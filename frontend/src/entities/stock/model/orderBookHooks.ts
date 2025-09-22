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

    console.log('호가창 SSE 시작:', stockCode);
    setIsLoading(true);
    setError(null);

    const eventSource = subscribeOrderBook(stockCode, newData => {
      console.log('호가창 데이터 수신:', {
        stockCode,
        hasAsk: !!newData.Ask,
        hasBuy: !!newData.Buy,
        askCount: newData.Ask ? Object.keys(newData.Ask).length : 0,
        buyCount: newData.Buy ? Object.keys(newData.Buy).length : 0,
        sampleAsk: newData.Ask ? Object.values(newData.Ask)[0] : null,
        sampleBuy: newData.Buy ? Object.values(newData.Buy)[0] : null,
      });
      setData(newData);
      setIsLoading(false);
    });

    eventSourceRef.current = eventSource;

    return () => {
      console.log('호가창 SSE 종료:', stockCode);
      eventSource.close();
      eventSourceRef.current = null;
    };
  }, [stockCode]);

  return { data, isLoading, error };
};
