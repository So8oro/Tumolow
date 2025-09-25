import { create } from 'zustand';
import { TradeExecution } from '@/entities/tradeExecution/model/types';

interface TradeExecutionState {
  // 각 종목별 체결 정보를 저장하는 Map
  executions: Map<string, TradeExecution[]>;
  // 각 종목별 로딩 상태
  loadingStates: Map<string, boolean>;
  // 각 종목별 에러 상태
  errorStates: Map<string, Error | null>;
  // SSE 연결 상태
  connectionStates: Map<string, boolean>;
}

interface TradeExecutionActions {
  // 체결 정보 추가
  addExecution: (stockCode: string, execution: TradeExecution) => void;
  // 체결 정보 초기화
  clearExecutions: (stockCode: string) => void;
  // 로딩 상태 설정
  setLoading: (stockCode: string, loading: boolean) => void;
  // 에러 상태 설정
  setError: (stockCode: string, error: Error | null) => void;
  // 연결 상태 설정
  setConnectionState: (stockCode: string, connected: boolean) => void;
  // 특정 종목의 체결 정보 가져오기
  getExecutions: (stockCode: string) => TradeExecution[];
  // 특정 종목의 로딩 상태 가져오기
  getLoading: (stockCode: string) => boolean;
  // 특정 종목의 에러 상태 가져오기
  getError: (stockCode: string) => Error | null;
  // 특정 종목의 연결 상태 가져오기
  getConnectionState: (stockCode: string) => boolean;
}

type TradeExecutionStore = TradeExecutionState & TradeExecutionActions;

export const useTradeExecutionStore = create<TradeExecutionStore>(
  (set, get) => ({
    executions: new Map(),
    loadingStates: new Map(),
    errorStates: new Map(),
    connectionStates: new Map(),

    addExecution: (stockCode: string, execution: TradeExecution) => {
      set(state => {
        const newExecutions = new Map(state.executions);
        const currentExecutions = newExecutions.get(stockCode) || [];

        // 새로운 체결 정보를 맨 앞에 추가하고 최대 20개까지만 유지
        const updatedExecutions = [execution, ...currentExecutions].slice(
          0,
          20,
        );
        newExecutions.set(stockCode, updatedExecutions);

        return {
          executions: newExecutions,
        };
      });
    },

    clearExecutions: (stockCode: string) => {
      set(state => {
        const newExecutions = new Map(state.executions);
        newExecutions.set(stockCode, []);
        return { executions: newExecutions };
      });
    },

    setLoading: (stockCode: string, loading: boolean) => {
      set(state => {
        const newLoadingStates = new Map(state.loadingStates);
        newLoadingStates.set(stockCode, loading);
        return { loadingStates: newLoadingStates };
      });
    },

    setError: (stockCode: string, error: Error | null) => {
      set(state => {
        const newErrorStates = new Map(state.errorStates);
        newErrorStates.set(stockCode, error);
        return { errorStates: newErrorStates };
      });
    },

    setConnectionState: (stockCode: string, connected: boolean) => {
      set(state => {
        const newConnectionStates = new Map(state.connectionStates);
        newConnectionStates.set(stockCode, connected);
        return { connectionStates: newConnectionStates };
      });
    },

    getExecutions: (stockCode: string) => {
      return get().executions.get(stockCode) || [];
    },

    getLoading: (stockCode: string) => {
      return get().loadingStates.get(stockCode) || false;
    },

    getError: (stockCode: string) => {
      return get().errorStates.get(stockCode) || null;
    },

    getConnectionState: (stockCode: string) => {
      return get().connectionStates.get(stockCode) || false;
    },
  }),
);
