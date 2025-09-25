import { useState, useEffect, useRef } from 'react';
import { createTradeExecutionStream } from './tradeExecutionApi';
import { TradeExecution } from '@/entities/tradeExecution/model/types';
import { useSSEConnection } from '@/shared/hooks/useSSEConnectionManager';

export const useTradeExecution = (stockCode: string) => {
  const [executions, setExecutions] = useState<TradeExecution[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const url = `${process.env.BASE_URL}/sse/stocks/${stockCode}/executions`;
  const subscriberId = `execution-${stockCode}`;

  const handleData = (execution: TradeExecution) => {
    setExecutions(prev => {
      // 새로운 체결 정보를 맨 앞에 추가하고 최대 20개까지만 유지
      const newExecutions = [execution, ...prev].slice(0, 20);
      return newExecutions;
    });
  };

  const handleError = (error: Error) => {
    setError(error);
    setIsLoading(false);
  };

  useSSEConnection(url, subscriberId, handleData, handleError);

  useEffect(() => {
    if (!stockCode) return;
    setIsLoading(true);
    setError(null);
    setExecutions([]);
    setIsLoading(false);
  }, [stockCode]);

  return {
    data: executions,
    isLoading,
    error,
  };
};
