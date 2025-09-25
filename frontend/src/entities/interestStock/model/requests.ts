import { api } from '@/shared/api/api';
import { InterestStockResponse } from './response';

export const getInterestStock = async () => {
  try {
    const response = await api.get('/api/my/watchlist');
    return response.data as InterestStockResponse;
  } catch (error) {
    return { Out: [] };
  }
};
