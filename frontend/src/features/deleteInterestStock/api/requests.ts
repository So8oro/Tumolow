import { api } from '@/shared/api/api';

export const deleteInterestStock = async (stockCode: string) => {
  const response = await api.delete(`/api/my/watchlist/${stockCode}`);
  return response.data;
};
