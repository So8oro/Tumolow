import { api } from '@/shared/api/api';
import { CashBalanceResponse } from '../model/types';

export const getCashBalance = async (): Promise<CashBalanceResponse> => {
  const response = await api.get<CashBalanceResponse>('/api/cash-balance');
  return response.data;
};
