import { api } from '@/shared/api/api';
import { RecentStockResponse } from './response';

export const getRecentStock = async () => {
  const response = await api.get('/api/my/stockrecent');
  return response.data as RecentStockResponse;
};
