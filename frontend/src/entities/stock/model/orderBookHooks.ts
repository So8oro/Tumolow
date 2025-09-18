import { useState, useEffect, useRef } from 'react';
import { subscribeOrderBook } from '@/entities/stock/model/requests';
import { getOrderBookResponse } from '@/entities/stock/model/response';

export const useOrderBook = (stockCode: string) => {
  const [data, setData] = useState<getOrderBookResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const eventSourceRef = useRef<EventSource | null>(null);

  useEffect(() => {
    if (!stockCode) return;

    setIsLoading(true);
    setError(null);

    const eventSource = subscribeOrderBook(stockCode, newData => {
      setData(newData);
      setIsLoading(false);
    });

    eventSourceRef.current = eventSource;

    return () => {
      eventSource.close();
      eventSourceRef.current = null;
    };
  }, [stockCode]);

  return { data, isLoading, error };
};
