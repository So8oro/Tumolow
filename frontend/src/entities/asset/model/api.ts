import { get } from '@/shared/api/api';
import { CashBalanceResponse, HoldingsResponse } from './types';

// 예수금 조회
export const getCashBalance = async (): Promise<CashBalanceResponse> => {
  // 개발 환경에서 폴백 확인을 위한 인위적 지연
  if (process.env.NODE_ENV === 'development') {
    await new Promise(resolve => setTimeout(resolve, 2000)); // 2초 지연
  }
  return get<CashBalanceResponse>('/api/my/cashBalance');
};

// 보유종목 조회
export const getHoldings = async (): Promise<HoldingsResponse> => {
  // 개발 환경에서 폴백 확인을 위한 인위적 지연
  if (process.env.NODE_ENV === 'development') {
    await new Promise(resolve => setTimeout(resolve, 2000)); // 2초 지연
  }
  return get<HoldingsResponse>('/api/my/holdings/');
};
