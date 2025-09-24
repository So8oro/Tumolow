import { api } from '@/shared/api/api';
import { handleFetchError } from '@/shared';
import { InterestStockResponse } from './response';

export const getInterestStock = async () => {
  try {
    const response = await api.get('/api/my/watchlist');
    return response.data as InterestStockResponse;
  } catch (error) {
    handleFetchError(error, '관심 종목을 불러올 수 없습니다');
    return { Out: [] };
  }
};
