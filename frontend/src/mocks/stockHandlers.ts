import { http, HttpResponse } from 'msw';
import { BASE_URL } from '@mocks/constants';
import { getStockMetadataResponse } from '@/entities/stock/model/response';
import { buildMockCandles } from '@/widgets/stockChart/model/mockCandleGenerator';

export const stockHandlers = [
  http.get(`${BASE_URL}/api/stocks/:stockCode/latest`, async ({ params }) => {
    const { stockCode } = params as { stockCode: string };
    await new Promise(resolve => setTimeout(resolve, 1000));
    return HttpResponse.json<getStockMetadataResponse>({
      stockCode,
      price: 101450,
      change: 13550,
      changeRate: 15.4,
      standard: 87900,
    });
  }),
  http.get(
    `${BASE_URL}/api/stocks/:stockCode/candle`,
    ({ params, request }) => {
      const { stockCode } = params as { stockCode: string };
      const url = new URL(request.url);

      const interval = (url.searchParams.get('interval') || undefined) as
        | 'day'
        | 'week'
        | 'month'
        | '1min'
        | '5min'
        | '15min'
        | '30min'
        | '60min'
        | undefined;

      const from = url.searchParams.get('from');
      const to = url.searchParams.get('to');

      // 밀리초 문자열을 숫자로 변환
      const fromTimestamp = from ? Number(from) : undefined;
      const toTimestamp = to ? Number(to) : undefined;

      console.log('MSW Handler - Request params:', {
        stockCode,
        interval,
        from,
        to,
        fromTimestamp,
        toTimestamp,
      });

      const payload = buildMockCandles({
        stockCode,
        interval,
        from: fromTimestamp,
        to: toTimestamp,
      });

      console.log('MSW Handler - Generated payload:', payload);

      return HttpResponse.json(payload);
    },
  ),
];
