import { get } from '@/shared/api/api';
import { CashBalanceResponse, HoldingsResponse } from './types';

// 예수금 조회
export const getCashBalance = async (): Promise<CashBalanceResponse> => {
  return get<CashBalanceResponse>('/api/my/cashBalance');
};

// 보유종목 조회
export const getHoldings = async (): Promise<HoldingsResponse> => {
  return get<HoldingsResponse>('/api/my/holdings/');
};
