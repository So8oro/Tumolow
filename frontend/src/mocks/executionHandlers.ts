import { http, HttpResponse } from 'msw';
import { BASE_URL } from '@mocks/constants';

const mockExecutionEvents = [
  {
    execId: 1,
    orderId: 1001,
    stockCode: '005930',
    execPrice: 75000,
    execQty: 10,
    execTotPrice: 750000,
    execTime: Date.now(),
    priceType: 'LIMIT',
  },
  {
    execId: 2,
    orderId: 1002,
    stockCode: '000660',
    execPrice: 85000,
    execQty: 5,
    execTotPrice: 425000,
    execTime: Date.now() + 1000,
    priceType: 'MARKET',
  },
  {
    execId: 3,
    orderId: 1003,
    stockCode: '035420',
    execPrice: 280000,
    execQty: 2,
    execTotPrice: 560000,
    execTime: Date.now() + 2000,
    priceType: 'LIMIT',
  },
  // 시장가 체결 이벤트 추가
  {
    execId: 4,
    orderId: 100008, // orderHandlers의 시장가 대기 주문 ID와 매칭
    stockCode: '005930',
    execPrice: 75500,
    execQty: 15,
    execTotPrice: 1132500,
    execTime: Date.now() + 3000,
    priceType: 'MARKET',
  },
  {
    execId: 5,
    orderId: 100009,
    stockCode: '000660',
    execPrice: 84500,
    execQty: 25,
    execTotPrice: 2112500,
    execTime: Date.now() + 4000,
    priceType: 'MARKET',
  },
  {
    execId: 6,
    orderId: 100010,
    stockCode: '035420',
    execPrice: 275000,
    execQty: 8,
    execTotPrice: 2200000,
    execTime: Date.now() + 5000,
    priceType: 'MARKET',
  },
];

export const executionHandlers = [
  http.get(`${BASE_URL}/sse/user/trades`, async () => {
    console.log('MSW: 체결통보 SSE 핸들러 호출됨');

    const stream = new ReadableStream({
      start(controller) {
        console.log('MSW: SSE 스트림 시작');

        // 연결 확인 메시지 전송
        const connectMessage =
          'data: Connected: SSE for execution notifications\n\n';
        controller.enqueue(new TextEncoder().encode(connectMessage));

        const sendData = () => {
          const randomEvent =
            mockExecutionEvents[
              Math.floor(Math.random() * mockExecutionEvents.length)
            ];
          const event = {
            ...randomEvent,
            stockName:
              randomEvent.stockCode === '005930'
                ? '삼성전자'
                : randomEvent.stockCode === '000660'
                  ? 'SK하이닉스'
                  : randomEvent.stockCode === '035420'
                    ? 'NAVER'
                    : '기타종목',
            orderType: Math.random() > 0.5 ? 'BUY' : 'SELL',
            execTime: Date.now(),
            priceType: randomEvent.priceType || 'LIMIT',
          };

          console.log('MSW: 체결통보 이벤트 전송:', event);
          const data = `data: ${JSON.stringify(event)}\n\n`;
          controller.enqueue(new TextEncoder().encode(data));
        };

        // 즉시 첫 번째 데이터 전송
        //sendData();

        // 5초마다 데이터 전송
        //const interval = setInterval(sendData, 5000);

        return () => {
          console.log('MSW: SSE 스트림 정리');
          //clearInterval(interval);
        };
      },
    });

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        Connection: 'keep-alive',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'Cache-Control',
      },
    });
  }),
];
