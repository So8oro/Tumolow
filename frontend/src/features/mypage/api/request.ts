import { api } from '@/shared/api/api';
import { CashBalanceResponse, HoldingsResponse } from '../model/types';

// 예수금 조회
export const getCashBalance = async (): Promise<CashBalanceResponse> => {
  const response = await api.get('/api/my/cashBalance');
  return response.data;
};

// 보유종목 조회
export const getHoldings = async (): Promise<HoldingsResponse> => {
  const response = await api.get('/api/my/holdings/');
  return response.data;
};
