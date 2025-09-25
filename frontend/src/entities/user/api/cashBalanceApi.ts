import { api } from '@/shared/api/api';
import { handleFetchError } from '@/shared';
import { CashBalanceResponse } from '@/entities/user/model/types';

export const getCashBalance = async (): Promise<CashBalanceResponse | null> => {
  try {
    const response = await api.get<CashBalanceResponse>('/api/my/cashBalance');
    return response.data;
  } catch (error) {
    handleFetchError(error, '현금 잔고를 불러올 수 없습니다');
    return null;
  }
};
