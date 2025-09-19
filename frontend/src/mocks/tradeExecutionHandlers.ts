import { http } from 'msw';
import { BASE_URL } from './constants';

// 체결 정보 생성 함수
const generateTradeExecution = (
  stockCode: string,
  basePrice: number = 80000,
) => {
  const priceVariation = Math.random() * 200 - 100; // -100 ~ +100 변동
  const execPrice = Math.max(1, Math.round(basePrice + priceVariation));
  const execQty = Math.floor(Math.random() * 500) + 1; // 1 ~ 500 수량

  return {
    execId: Date.now() + Math.floor(Math.random() * 1000),
    orderId: Math.floor(Math.random() * 100000),
    stockCode,
    execPrice,
    execQty,
    execTotPrice: execPrice * execQty,
    execTime: Date.now(),
  };
};

export const tradeExecutionHandlers = [
  // 체결 정보 SSE 스트림
  http.get(
    `${BASE_URL}/sse/stocks/:stockCode/executions`,
    async ({ params }) => {
      const { stockCode } = params as { stockCode: string };

      console.log('MSW 체결 정보 SSE 핸들러 호출:', { stockCode });

      const stream = new ReadableStream({
        start(controller) {
          const sendData = () => {
            const tradeExecution = generateTradeExecution(stockCode);
            console.log('MSW 체결 정보 SSE 데이터 전송:', tradeExecution);

            const sseData = `data: ${JSON.stringify(tradeExecution)}\n\n`;
            controller.enqueue(new TextEncoder().encode(sseData));
          };

          // 초기 데이터 전송
          sendData();

          // 2초 간격으로 데이터 전송 (호가와 유사하게)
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
    },
  ),
];
