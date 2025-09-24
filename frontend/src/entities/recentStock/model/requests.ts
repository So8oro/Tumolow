import { api } from '@/shared/api/api';
import { handleFetchError } from '@/shared';
import { RecentStockResponse } from './response';

export const getRecentStock = async () => {
  try {
    const response = await api.get('/api/my/stockrecent');
    return response.data as RecentStockResponse;
  } catch (error) {
    handleFetchError(error, '최근 본 주식을 불러올 수 없습니다');
    return null;
  }
};
