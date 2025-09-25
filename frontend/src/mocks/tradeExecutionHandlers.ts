import { http } from 'msw';
import { BASE_URL } from './constants';

// 5개의 고정된 체결 정보 데이터
const mockTradeExecutions = [
  {
    execId: 1,
    orderId: 10001,
    stockCode: '',
    execPrice: 80000,
    execQty: 100,
    execTotPrice: 8000000,
    execTime: 0, // 동적으로 설정
  },
  {
    execId: 2,
    orderId: 10002,
    stockCode: '',
    execPrice: 80050,
    execQty: 150,
    execTotPrice: 12007500,
    execTime: 0, // 동적으로 설정
  },
  {
    execId: 3,
    orderId: 10003,
    stockCode: '',
    execPrice: 79950,
    execQty: 200,
    execTotPrice: 15990000,
    execTime: 0, // 동적으로 설정
  },
  {
    execId: 4,
    orderId: 10004,
    stockCode: '',
    execPrice: 80100,
    execQty: 80,
    execTotPrice: 6408000,
    execTime: 0, // 동적으로 설정
  },
  {
    execId: 5,
    orderId: 10005,
    stockCode: '',
    execPrice: 79900,
    execQty: 300,
    execTotPrice: 23970000,
    execTime: 0, // 동적으로 설정
  },
];

// 체결 정보 생성 함수 (5개 데이터 순환)
let currentIndex = 0;

const generateTradeExecution = (stockCode: string) => {
  const execution = { ...mockTradeExecutions[currentIndex] };

  // 동적 데이터 설정
  execution.stockCode = stockCode;
  execution.execTime = Date.now();
  execution.execId = Date.now() + execution.execId;

  // 다음 인덱스로 순환
  currentIndex = (currentIndex + 1) % mockTradeExecutions.length;

  console.log('SSE 체결 정보 생성:', {
    execTime: new Date(execution.execTime).toLocaleTimeString(),
    execPrice: execution.execPrice,
  });

  return execution;
};

export const tradeExecutionHandlers = [
  // 체결 정보 SSE 스트림
  http.get(
    `${BASE_URL}/sse/stocks/:stockCode/executions`,
    async ({ params }) => {
      const { stockCode } = params as { stockCode: string };

      const stream = new ReadableStream({
        start(controller) {
          const sendData = () => {
            const tradeExecution = generateTradeExecution(stockCode);

            const sseData = `data: ${JSON.stringify(tradeExecution)}\n\n`;
            controller.enqueue(new TextEncoder().encode(sseData));
          };

          // 초기 데이터 전송
          sendData();

          const interval = setInterval(sendData, 500);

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
    },
  ),
];
