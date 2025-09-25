import { useEffect, useRef } from 'react';
import { useTradeExecutionStore } from './useTradeExecutionStore';
import { TradeExecution } from './types';

/**
 * TradeExecution 데이터 유효성 검증
 */
const isValidTradeExecution = (
  data: any,
): data is {
  stockCode: string;
  price: number;
  high: number;
  low: number;
  open: number;
  standard: number;
  change: number;
  changeRate: number;
  volume: number;
  amount: number;
  baseTime: number;
} => {
  return (
    data &&
    typeof data === 'object' &&
    typeof data.stockCode === 'string' &&
    typeof data.price === 'number' &&
    typeof data.high === 'number' &&
    typeof data.low === 'number' &&
    typeof data.open === 'number' &&
    typeof data.standard === 'number' &&
    typeof data.change === 'number' &&
    typeof data.changeRate === 'number' &&
    typeof data.volume === 'number' &&
    typeof data.amount === 'number' &&
    typeof data.baseTime === 'number' &&
    data.price > 0 &&
    data.high > 0 &&
    data.low > 0 &&
    data.open > 0 &&
    data.standard > 0 &&
    data.volume >= 0 &&
    data.amount >= 0 &&
    data.baseTime > 0
  );
};

/**
 * 전역 SSE 연결을 관리하는 훅
 * 여러 컴포넌트에서 동일한 주식 코드에 대해 SSE를 구독할 때 하나의 연결만 유지
 */
// 주식코드별 전역 연결 상태 (싱글톤)
type Connection = { eventSource: EventSource | null; subscribers: number };
const connectionMap: Map<string, Connection> = new Map();

export const useTradeExecutionSSEProvider = (stockCode: string) => {
  // 현재 훅 인스턴스가 바라보는 연결 객체 레퍼런스
  const connectionRef = useRef<Connection | null>(null);
  const {
    addExecution,
    setLoading,
    setError,
    setConnectionState,
    clearExecutions,
  } = useTradeExecutionStore();

  // SSE 연결 시작
  const startSSE = () => {
    // 주식코드별 전역 연결 객체 확보
    let conn = connectionMap.get(stockCode);
    if (!conn) {
      conn = { eventSource: null, subscribers: 0 };
      connectionMap.set(stockCode, conn);
    }
    connectionRef.current = conn;

    if (conn.eventSource) {
      return; // 이미 연결되어 있음
    }

    console.log('체결 정보 SSE 연결 시작:', stockCode);
    setLoading(stockCode, true);
    setError(stockCode, null);
    clearExecutions(stockCode);

    const url = `${process.env.BASE_URL}/sse/stocks/${stockCode}/executions`;
    console.log('체결 정보 SSE URL:', url);

    const eventSource = new EventSource(url);
    conn.eventSource = eventSource;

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
          execPrice: execution.price,
          execQty: execution.volume,
          execTime: new Date(execution.baseTime).toLocaleTimeString(),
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
  };

  // SSE 연결 종료
  const stopSSE = () => {
    const conn = connectionRef.current || connectionMap.get(stockCode);
    if (conn && conn.eventSource) {
      console.log('체결 정보 SSE 연결 종료:', stockCode);
      conn.eventSource.close();
      conn.eventSource = null;
      setConnectionState(stockCode, false);
    }
  };

  // 구독자 등록
  const subscribe = () => {
    let conn = connectionMap.get(stockCode);
    if (!conn) {
      conn = { eventSource: null, subscribers: 0 };
      connectionMap.set(stockCode, conn);
    }
    connectionRef.current = conn;

    conn.subscribers += 1;
    console.log(`체결 정보 SSE 구독자 증가: ${conn.subscribers}`, stockCode);

    if (conn.subscribers === 1) {
      startSSE();
    }
  };

  // 구독자 해제
  const unsubscribe = () => {
    const conn = connectionRef.current || connectionMap.get(stockCode);
    if (!conn) return;

    conn.subscribers = Math.max(0, conn.subscribers - 1);
    console.log(`체결 정보 SSE 구독자 감소: ${conn.subscribers}`, stockCode);

    if (conn.subscribers === 0) {
      stopSSE();
    }
  };

  // 컴포넌트 마운트 시 구독
  useEffect(() => {
    if (!stockCode) return;

    subscribe();

    return () => {
      unsubscribe();
    };
  }, [stockCode]);

  return {
    isConnected: useTradeExecutionStore
      .getState()
      .getConnectionState(stockCode),
    subscriberCount: connectionMap.get(stockCode)?.subscribers ?? 0,
  };
};
