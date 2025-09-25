import { useEffect, useRef } from 'react';
import { useTradeExecutionStore } from '@/entities/tradeExecution/model/useTradeExecutionStore';
import { TradeExecution } from '@/entities/tradeExecution/model/types';

/**
 * TradeExecution 데이터 유효성 검증
 */
const isValidTradeExecution = (data: any): data is TradeExecution => {
  return (
    data &&
    typeof data === 'object' &&
    typeof data.execId === 'number' &&
    typeof data.orderId === 'number' &&
    typeof data.stockCode === 'string' &&
    typeof data.execPrice === 'number' &&
    typeof data.execQty === 'number' &&
    typeof data.execTotPrice === 'number' &&
    typeof data.execTime === 'number' &&
    data.execPrice > 0 &&
    data.execQty > 0 &&
    data.execTotPrice > 0 &&
    data.execTime > 0
  );
};

/**
 * 체결 정보 SSE 연결을 관리하는 훅
 * @param stockCode 종목 코드
 */
export const useTradeExecutionSSE = (stockCode: string) => {
  const eventSourceRef = useRef<EventSource | null>(null);
  const {
    addExecution,
    setLoading,
    setError,
    setConnectionState,
    clearExecutions,
  } = useTradeExecutionStore();

  useEffect(() => {
    if (!stockCode) return;

    console.log('체결 정보 SSE 연결 시작:', stockCode);
    setLoading(stockCode, true);
    setError(stockCode, null);
    clearExecutions(stockCode);

    const url = `${process.env.BASE_URL}/sse/stocks/${stockCode}/executions`;
    console.log('체결 정보 SSE URL:', url);

    const eventSource = new EventSource(url);
    eventSourceRef.current = eventSource;

    eventSource.onopen = () => {
      console.log('체결 정보 SSE 연결 성공:', stockCode);
      setConnectionState(stockCode, true);
      setLoading(stockCode, false);
    };

    eventSource.onmessage = event => {
      try {
        // "Connected:" 같은 연결 메시지는 무시
        if (event.data.startsWith('Connected:') || event.data.trim() === '') {
          return;
        }

        // JSON 파싱 전에 데이터 검증
        let parsedData;
        try {
          parsedData = JSON.parse(event.data);
        } catch (parseError) {
          console.error('JSON 파싱 실패:', parseError, 'Raw data:', event.data);
          return;
        }

        // TradeExecution 타입 검증
        if (!isValidTradeExecution(parsedData)) {
          console.error('유효하지 않은 체결 정보 데이터:', parsedData);
          return;
        }

        const execution: TradeExecution = parsedData;
        console.log('체결 정보 SSE 데이터 수신:', {
          stockCode,
          execution,
          execPrice: execution.execPrice,
          execQty: execution.execQty,
          execTime: new Date(execution.execTime).toLocaleTimeString(),
        });

        addExecution(stockCode, execution);
      } catch (error) {
        console.error('체결 정보 처리 에러:', error);
        setError(
          stockCode,
          new Error('Failed to process trade execution data'),
        );
        setLoading(stockCode, false);
      }
    };

    eventSource.onerror = error => {
      console.error('체결 정보 SSE 에러:', error);
      setError(stockCode, new Error('SSE connection failed'));
      setConnectionState(stockCode, false);
      setLoading(stockCode, false);
    };

    return () => {
      console.log('체결 정보 SSE 연결 종료:', stockCode);
      if (eventSourceRef.current) {
        eventSourceRef.current.close();
        eventSourceRef.current = null;
      }
      setConnectionState(stockCode, false);
    };
  }, [
    stockCode,
    addExecution,
    setLoading,
    setError,
    setConnectionState,
    clearExecutions,
  ]);

  return {
    isConnected: useTradeExecutionStore
      .getState()
      .getConnectionState(stockCode),
  };
};
