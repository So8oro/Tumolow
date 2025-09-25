import { useState, useEffect, useRef } from 'react';
import { subscribeOrderBook } from '@/entities/stock/model/requests';
import { getOrderBookResponse } from '@/entities/stock/model/response';
import { useSSEConnection } from '@/shared/hooks/useSSEConnectionManager';

export const useOrderBook = (stockCode: string) => {
  const [data, setData] = useState<getOrderBookResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  if (!stockCode) {
    return { data: null, isLoading: true, error: null };
  }

  const url = `${process.env.BASE_URL}/sse/stocks/${stockCode}/quotes`;
  const subscriberId = `orderbook-${stockCode}`;

  const handleData = (newData: getOrderBookResponse) => {
    setData(newData);
    setIsLoading(false);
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
  }, [stockCode]);

  return { data, isLoading, error };
};
