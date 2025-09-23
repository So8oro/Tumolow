import { useState, useEffect, useRef } from 'react';
import { createTradeExecutionStream } from './tradeExecutionApi';
import { TradeExecution } from '@/entities/tradeExecution/model/types';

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
    setExecutions([]);
    setIsLoading(false);

    const eventSource = createTradeExecutionStream(
      stockCode,
      execution => {
        setExecutions(prev => {
          // 새로운 체결 정보를 맨 앞에 추가하고 최대 20개까지만 유지
          const newExecutions = [execution, ...prev].slice(0, 20);
          return newExecutions;
        });
      },
      error => {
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
