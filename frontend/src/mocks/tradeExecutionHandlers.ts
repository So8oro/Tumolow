import { http } from 'msw';
import { BASE_URL } from './constants';

// 5개의 고정된 체결 정보 데이터
const mockTradeExecutions = [
  {
    stockCode: '010060',
    price: 249000,
    high: 252500,
    low: 225500,
    open: 226500,
    standard: 228000,
    change: 21000,
    changeRate: 9.21,
    volume: 6220073,
    amount: 1524678654250,
    baseTime: 0, // 동적으로 설정
  },
  {
    stockCode: '010060',
    price: 251000,
    high: 253000,
    low: 228000,
    open: 229000,
    standard: 230000,
    change: 21000,
    changeRate: 9.13,
    volume: 6150000,
    amount: 1543650000000,
    baseTime: 0, // 동적으로 설정
  },
  {
    stockCode: '010060',
    price: 248500,
    high: 251500,
    low: 227000,
    open: 228000,
    standard: 229000,
    change: 19500,
    changeRate: 8.51,
    volume: 6100000,
    amount: 1515850000000,
    baseTime: 0, // 동적으로 설정
  },
  {
    stockCode: '010060',
    price: 250000,
    high: 252000,
    low: 228500,
    open: 229500,
    standard: 230500,
    change: 19500,
    changeRate: 8.46,
    volume: 6180000,
    amount: 1545000000000,
    baseTime: 0, // 동적으로 설정
  },
  {
    stockCode: '010060',
    price: 247500,
    high: 250500,
    low: 226500,
    open: 227500,
    standard: 228500,
    change: 19000,
    changeRate: 8.31,
    volume: 6250000,
    amount: 1546875000000,
    baseTime: 0, // 동적으로 설정
  },
];

// 체결 정보 생성 함수 (5개 데이터 순환)
let currentIndex = 0;

const generateTradeExecution = (stockCode: string) => {
  const execution = { ...mockTradeExecutions[currentIndex] };

  // 동적 데이터 설정
  execution.stockCode = stockCode;
  execution.baseTime = Date.now();

  // 다음 인덱스로 순환
  currentIndex = (currentIndex + 1) % mockTradeExecutions.length;

  console.log('SSE 체결 정보 생성:', {
    baseTime: new Date(execution.baseTime).toLocaleTimeString(),
    price: execution.price,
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
