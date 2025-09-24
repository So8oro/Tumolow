import { api } from '@/shared/api/api';
import { handleFetchError } from '@/shared';

export const deleteInterestStock = async (stockCode: string) => {
  try {
    const response = await api.delete('/api/my/watchlist', { data: { stockCode } });
    return response.data;
  } catch (error) {
    handleFetchError(error, '관심 종목 삭제에 실패했습니다');
    return null;
  }
};
