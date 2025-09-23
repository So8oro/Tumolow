import { api } from '@/shared/api/api';

export const postInterestStock = async (stockCode: string) => {
  const response = await api.post('/api/my/watchlist', { stockCode });
  return response.data;
};
