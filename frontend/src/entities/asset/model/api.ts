import { api } from '@/shared/api/api';
import { handleFetchError } from '@/shared';
import { CashBalanceResponse, HoldingsResponse } from './types';

// 예수금 조회
export const getCashBalance = async () => {
  try {
    const response = await api.get('/api/my/cashBalance');
    return response.data as CashBalanceResponse;
  } catch (error) {
    handleFetchError(error, '현금 잔고를 불러올 수 없습니다');
    return null;
  }
};

// 보유종목 조회
export const getHoldings = async () => {
  try {
    const response = await api.get('/api/my/holdings');
    return response.data as HoldingsResponse;
  } catch (error) {
    handleFetchError(error, '보유 종목을 불러올 수 없습니다');
    return null;
  }
};
