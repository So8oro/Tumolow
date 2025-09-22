/**
 * 자산 관련 API 요청 함수들
 */

import { api } from '@/shared/api/api';
import { CashBalanceResponse, HoldingsResponse } from './types';

/**
 * 현금 잔고 조회
 */
export const getCashBalance = async (): Promise<CashBalanceResponse> => {
  const response = await api.get<CashBalanceResponse>('/api/cash-balance');
  return response.data;
};

/**
 * 보유 종목 조회
 */
export const getHoldings = async (): Promise<HoldingsResponse> => {
  const response = await api.get<HoldingsResponse>('/api/holdings');
  return response.data;
};
