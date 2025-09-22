import { api } from '@/shared/api/api';
import { CashBalanceResponse, HoldingsResponse } from './types';

// 예수금 조회
export const getCashBalance = async () => {
  const response = await api.get('/api/my/cashBalance');
  return response.data as CashBalanceResponse;
};

// 보유종목 조회
export const getHoldings = async () => {
  const response = await api.get('/api/my/holdings/');
  return response.data as HoldingsResponse;
};
