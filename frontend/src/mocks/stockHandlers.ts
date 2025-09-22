import { http, HttpResponse } from 'msw';
import { BASE_URL } from '@mocks/constants';
import {
  getStockMetadataResponse,
  getOrderBookResponse,
  OrderBookItem,
} from '@/entities/stock/model/response';
import { buildMockCandles } from '@/widgets/stockChart/model/mockCandleGenerator';
import mockCandlesData from './A005930_candles_converted.json';

const buildMockOrderBook = (stockCode: string): getOrderBookResponse => {
  const basePrice = 70000;
  const askPrices = Array.from(
    { length: 10 },
    (_, i) => basePrice + (i + 1) * 100,
  );
  const buyPrices = Array.from({ length: 10 }, (_, i) => basePrice - i * 100);

  const Ask: Record<string, OrderBookItem> = {};
  const Buy: Record<string, OrderBookItem> = {};

  askPrices.forEach((price, index) => {
    Ask[`${index + 1}`] = {
      price,
      qty: Math.floor(Math.random() * 5000) + 1000,
      delta: Math.floor(Math.random() * 1000) - 500,
    };
  });

  buyPrices.forEach((price, index) => {
    Buy[`${index + 1}`] = {
      price,
      qty: Math.floor(Math.random() * 5000) + 1000,
      delta: Math.floor(Math.random() * 1000) - 500,
    };
  });

  return {
    stockCode,
    baseTime: Date.now(),
    Ask,
    Buy,
  };
};

export const stockHandlers = [
  // 주식 메타데이터 API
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

      // 실제 목업 데이터를 사용하거나 buildMockCandles 사용
      let payload;

      if (interval === 'day' && !fromTimestamp && !toTimestamp) {
        // 일봉이고 특정 기간 요청이 없으면 실제 목업 데이터 사용
        const convertedData = mockCandlesData.map((candle: any) => ({
          baseTime: candle.baseTime,
          open: candle.open,
          high: candle.high,
          low: candle.low,
          close: candle.close,
          volume: candle.volume,
        }));

        payload = {
          stockCode,
          Out: convertedData.slice(-100), // 최근 100개만 반환
        };
      } else {
        // 다른 경우는 기존 buildMockCandles 사용
        payload = buildMockCandles({
          stockCode,
          interval,
          from: fromTimestamp,
          to: toTimestamp,
        });
      }

      console.log('MSW Handler - Generated payload:', payload);

      return HttpResponse.json(payload);
    },
  ),

  http.get(`${BASE_URL}/sse/stocks/:stockCode/quotes`, async ({ params }) => {
    const { stockCode } = params as { stockCode: string };

    const stream = new ReadableStream({
      start(controller) {
        const sendData = () => {
          const payload = buildMockOrderBook(stockCode);
          console.log('MSW Handler - OrderBook SSE:', payload);

          const sseData = `data: ${JSON.stringify(payload)}\n\n`;
          controller.enqueue(new TextEncoder().encode(sseData));
        };

        sendData();

        const interval = setInterval(sendData, 2000);

        return () => clearInterval(interval);
      },
    });

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        Connection: 'keep-alive',
      },
    });
  }),
];
