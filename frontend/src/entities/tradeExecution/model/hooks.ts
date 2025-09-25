import { useState, useEffect, useRef } from 'react';
import { TradeExecution } from './types';
import { createTradeExecutionStream } from '../api/tradeExecutionApi';

/**
 * 체결 정보 SSE 훅
 * @param stockCode 종목 코드
 * @returns 체결 정보 데이터, 로딩 상태, 에러 상태
 */
export const useTradeExecution = (stockCode: string) => {
  const [executions, setExecutions] = useState<TradeExecution[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const eventSourceRef = useRef<EventSource | null>(null);

  useEffect(() => {
    if (!stockCode) return;

    console.log('체결 정보 SSE 훅 시작:', stockCode);
    setIsLoading(true);
    setError(null);
    setIsLoading(false);

    const eventSource = createTradeExecutionStream(
      stockCode,
      execution => {
        console.log('체결 정보 데이터 수신:', {
          stockCode,
          execution,
          execPrice: execution.execPrice,
          execQty: execution.execQty,
          execTime: new Date(execution.execTime).toLocaleTimeString(),
        });
        setExecutions(prev => {
          // 새로운 체결 정보를 맨 앞에 추가하고 최대 20개까지만 유지
          const newExecutions = [execution, ...prev].slice(0, 20);
          console.log('체결 정보 업데이트:', {
            prevCount: prev.length,
            newCount: newExecutions.length,
            latestExecution: newExecutions[0],
          });
          return newExecutions;
        });
      },
      error => {
        console.error('체결 정보 SSE 에러:', error);
        setError(error);
        setIsLoading(false);
      },
    );

    eventSourceRef.current = eventSource;

    return () => {
      console.log('체결 정보 SSE 연결 종료');
      eventSource.close();
      eventSourceRef.current = null;
    };
  }, [stockCode]);

  return {
    data: executions,
    isLoading,
    error,
  };
};
