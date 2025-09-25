/**
 * 자산 관련 API 요청 함수들
 */

import { api } from '@/shared/api/api';
import { handleFetchError } from '@/shared';
import { CashBalanceResponse, HoldingsResponse } from './types';

/**
 * 현금 잔고 조회
 */
export const getCashBalance = async (): Promise<CashBalanceResponse | null> => {
  try {
    const response = await api.get<CashBalanceResponse>('/api/cash-balance');
    return response.data;
  } catch (error) {
    return null;
  }
};

/**
 * 보유 종목 조회
 */
export const getHoldings = async (): Promise<HoldingsResponse | null> => {
  try {
    const response = await api.get<HoldingsResponse>('/api/holdings');
    return response.data;
  } catch (error) {
    return null;
  }
};
