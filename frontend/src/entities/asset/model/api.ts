import { api } from '@/shared/api/api';
import { handleFetchError } from '@/shared';
import { CashBalanceResponse, HoldingsResponse } from './types';

// 예수금 조회
export const getCashBalance = async () => {
  try {
    const response = await api.get('/api/my/cashBalance');
    return response.data as CashBalanceResponse;
  } catch (error) {
    return null;
  }
};

// 보유종목 조회
export const getHoldings = async () => {
  try {
    const response = await api.get('/api/my/holdings');
    return response.data as HoldingsResponse;
  } catch (error) {
    return null;
  }
};
