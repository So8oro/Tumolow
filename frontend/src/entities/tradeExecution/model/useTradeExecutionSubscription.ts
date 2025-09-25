import { useTradeExecutionStore } from './useTradeExecutionStore';
import { TradeExecution } from './types';

/**
 * 스토어에서 체결 정보를 구독하는 훅
 * SSE 연결은 useTradeExecutionSSEProvider에서 관리
 */
export const useTradeExecutionSubscription = (stockCode: string) => {
  const executions = useTradeExecutionStore((state) => 
    state.getExecutions(stockCode)
  );
  const isLoading = useTradeExecutionStore((state) => 
    state.getLoading(stockCode)
  );
  const error = useTradeExecutionStore((state) => 
    state.getError(stockCode)
  );
  const isConnected = useTradeExecutionStore((state) => 
    state.getConnectionState(stockCode)
  );

  return {
    executions,
    isLoading,
    error,
    isConnected,
  };
};
