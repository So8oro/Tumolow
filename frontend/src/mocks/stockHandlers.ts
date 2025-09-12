import { http, HttpResponse } from 'msw';
import { BASE_URL } from '@mocks/constants';
import {
  getStockMetadataResponse,
  getStockInitialCandleResponse,
} from '@/entities/stock/model/response';
import chartData from '@mocks/A005930_candles_converted.json';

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
  http.get(`${BASE_URL}/api/stocks/:stockCode/candle`, async () => {
    await new Promise(resolve => setTimeout(resolve, 1000));
    return HttpResponse.json<getStockInitialCandleResponse>({
      Out: chartData as any,
    });
  }),
];
