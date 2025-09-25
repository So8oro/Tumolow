import { create } from 'zustand';
import { TradeExecution } from '@/entities/tradeExecution/model/types';

interface TradeExecutionState {
  // 각 주식 코드별 체결 정보 저장
  executions: Record<string, TradeExecution[]>;
  // 각 주식 코드별 로딩 상태
  loading: Record<string, boolean>;
  // 각 주식 코드별 에러 상태
  errors: Record<string, Error | null>;
  // 각 주식 코드별 연결 상태
  connections: Record<string, boolean>;
}

interface TradeExecutionActions {
  // 체결 정보 추가
  addExecution: (stockCode: string, execution: TradeExecution) => void;
  // 체결 정보 목록 설정
  setExecutions: (stockCode: string, executions: TradeExecution[]) => void;
  // 체결 정보 초기화
  clearExecutions: (stockCode: string) => void;
  // 로딩 상태 설정
  setLoading: (stockCode: string, loading: boolean) => void;
  // 에러 상태 설정
  setError: (stockCode: string, error: Error | null) => void;
  // 연결 상태 설정
  setConnectionState: (stockCode: string, connected: boolean) => void;
  // 특정 주식의 체결 정보 가져오기
  getExecutions: (stockCode: string) => TradeExecution[];
  // 특정 주식의 로딩 상태 가져오기
  getLoading: (stockCode: string) => boolean;
  // 특정 주식의 에러 상태 가져오기
  getError: (stockCode: string) => Error | null;
  // 특정 주식의 연결 상태 가져오기
  getConnectionState: (stockCode: string) => boolean;
  // 모든 상태 초기화
  reset: () => void;
}

type TradeExecutionStore = TradeExecutionState & TradeExecutionActions;

const initialState: TradeExecutionState = {
  executions: {},
  loading: {},
  errors: {},
  connections: {},
};

export const useTradeExecutionStore = create<TradeExecutionStore>((set, get) => ({
  ...initialState,

  addExecution: (stockCode: string, execution: TradeExecution) => {
    set((state) => {
      const currentExecutions = state.executions[stockCode] || [];
      const newExecutions = [execution, ...currentExecutions].slice(0, 100); // 최대 100개 유지
      
      return {
        executions: {
          ...state.executions,
          [stockCode]: newExecutions,
        },
      };
    });
  },

  setExecutions: (stockCode: string, executions: TradeExecution[]) => {
    set((state) => ({
      executions: {
        ...state.executions,
        [stockCode]: executions,
      },
    }));
  },

  clearExecutions: (stockCode: string) => {
    set((state) => ({
      executions: {
        ...state.executions,
        [stockCode]: [],
      },
    }));
  },

  setLoading: (stockCode: string, loading: boolean) => {
    set((state) => ({
      loading: {
        ...state.loading,
        [stockCode]: loading,
      },
    }));
  },

  setError: (stockCode: string, error: Error | null) => {
    set((state) => ({
      errors: {
        ...state.errors,
        [stockCode]: error,
      },
    }));
  },

  setConnectionState: (stockCode: string, connected: boolean) => {
    set((state) => ({
      connections: {
        ...state.connections,
        [stockCode]: connected,
      },
    }));
  },

  getExecutions: (stockCode: string) => {
    return get().executions[stockCode] || [];
  },

  getLoading: (stockCode: string) => {
    return get().loading[stockCode] || false;
  },

  getError: (stockCode: string) => {
    return get().errors[stockCode] || null;
  },

  getConnectionState: (stockCode: string) => {
    return get().connections[stockCode] || false;
  },

  reset: () => {
    set(initialState);
  },
}));