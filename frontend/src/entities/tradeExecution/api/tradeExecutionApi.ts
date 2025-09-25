import { TradeExecution } from '@/entities/tradeExecution/model/types';

export interface TradeExecutionApiResponse {
  data: TradeExecution[];
}

/**
 * @deprecated 이 함수는 더 이상 사용되지 않습니다.
 * 대신 useTradeExecution 훅을 사용하세요.
 *
 * SSE 연결을 통한 실시간 체결 정보 스트림
 * @param stockCode 종목 코드
 * @param onData 데이터 수신 콜백
 * @param onError 에러 콜백
 * @returns EventSource 인스턴스
 */
export const createTradeExecutionStream = (
  stockCode: string,
  onData: (execution: TradeExecution) => void,
  onError: (error: Error) => void,
) => {
  console.warn(
    'createTradeExecutionStream은 deprecated되었습니다. useTradeExecution 훅을 사용하세요.',
  );

  const url = `${process.env.BASE_URL}/sse/stocks/${stockCode}/executions`;
  console.log('체결 정보 SSE 연결:', url);

  const eventSource = new EventSource(url);

  eventSource.onmessage = event => {
    try {
      // "Connected:" 같은 연결 메시지는 무시
      if (event.data.startsWith('Connected:') || event.data.trim() === '') {
        return;
      }

      const execution: TradeExecution = JSON.parse(event.data);
      console.log('체결 정보 SSE 데이터 수신:', execution);
      onData(execution);
    } catch (error) {
      console.error('체결 정보 파싱 에러:', error);
      onError(new Error('Failed to parse trade execution data'));
    }
  };

  eventSource.onerror = error => {
    console.error('체결 정보 SSE 에러:', error);
    onError(new Error('SSE connection failed'));
  };

  eventSource.onopen = () => {
    console.log('체결 정보 SSE 연결 성공');
  };

  return eventSource;
};
