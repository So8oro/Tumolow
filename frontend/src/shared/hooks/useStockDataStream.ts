import { useState, useEffect, useRef } from 'react';
import { getOrderBookResponse } from '@/entities/stock/model/response';
import { TradeExecution } from '@/entities/tradeExecution/model/types';

interface StockDataStreamOptions {
  onOrderBookData?: (data: getOrderBookResponse) => void;
  onTradeExecutionData?: (data: TradeExecution) => void;
  onError?: (error: Error) => void;
}

/**
 * 종목 데이터 스트림을 관리하는 훅
 * 하나의 SSE 연결로 호가와 체결가 데이터를 모두 처리
 */
export const useStockDataStream = (
  stockCode: string,
  options: StockDataStreamOptions = {},
) => {
  const [isConnected, setIsConnected] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const eventSourceRef = useRef<EventSource | null>(null);

  useEffect(() => {
    if (!stockCode) return;

    console.log('통합 SSE 스트림 시작:', stockCode);
    setIsConnected(false);
    setError(null);

    // 통합 SSE 엔드포인트 (호가 + 체결가)
    const url = `${process.env.BASE_URL}/sse/stocks/${stockCode}/data`;
    const eventSource = new EventSource(url);

    eventSource.onopen = () => {
      console.log('통합 SSE 연결 성공');
      setIsConnected(true);
    };

    eventSource.onmessage = event => {
      try {
        // 연결 메시지는 무시
        if (event.data.startsWith('Connected:') || event.data.trim() === '') {
          return;
        }

        const data = JSON.parse(event.data);

        // 데이터 타입에 따라 분기
        if (data.type === 'orderbook') {
          console.log('호가 데이터 수신:', data.payload);
          options.onOrderBookData?.(data.payload);
        } else if (data.type === 'execution') {
          console.log('체결가 데이터 수신:', data.payload);
          options.onTradeExecutionData?.(data.payload);
        }
      } catch (error) {
        console.error('SSE 데이터 파싱 에러:', error);
        const errorObj = new Error('Failed to parse SSE data');
        setError(errorObj);
        options.onError?.(errorObj);
      }
    };

    eventSource.onerror = error => {
      console.error('통합 SSE 에러:', error);
      const errorObj = new Error('SSE connection failed');
      setError(errorObj);
      options.onError?.(errorObj);
    };

    eventSourceRef.current = eventSource;

    return () => {
      console.log('통합 SSE 연결 종료');
      eventSource.close();
      eventSourceRef.current = null;
    };
  }, [stockCode, options]);

  return {
    isConnected,
    error,
  };
};
