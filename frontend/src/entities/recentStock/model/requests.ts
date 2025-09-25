import { api } from '@/shared/api/api';
import { handleFetchError } from '@/shared';
import { RecentStockResponse } from './response';

export const getRecentStock = async () => {
  try {
    const response = await api.get('/api/my/stockrecent');
    return response.data as RecentStockResponse;
  } catch (error) {
    return null;
  }
};
