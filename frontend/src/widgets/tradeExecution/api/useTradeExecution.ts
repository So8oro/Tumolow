import { useTradeExecutionStore } from '@/entities/tradeExecution/model/useTradeExecutionStore';
import { useTradeExecutionSSE } from '@/entities/tradeExecution/model/useTradeExecutionSSE';

/**
 * 체결 정보 훅 (Zustand 스토어 기반)
 * @param stockCode 종목 코드
 * @returns 체결 정보 데이터, 로딩 상태, 에러 상태
 */
export const useTradeExecution = (stockCode: string) => {
  // SSE 연결 관리
  useTradeExecutionSSE(stockCode);

  // 스토어에서 상태 가져오기
  const executions = useTradeExecutionStore(state => 
    state.getExecutions(stockCode)
  );
  const isLoading = useTradeExecutionStore(state => 
    state.getLoading(stockCode)
  );
  const error = useTradeExecutionStore(state => 
    state.getError(stockCode)
  );

  return {
    data: executions,
    isLoading,
    error,
  };
};
