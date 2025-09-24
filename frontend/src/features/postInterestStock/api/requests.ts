import { api } from '@/shared/api/api';
import { handleFetchError } from '@/shared';

export const postInterestStock = async (stockCode: string) => {
  try {
    const response = await api.post('/api/my/watchlist', { stockCode });
    return response.data;
  } catch (error) {
    handleFetchError(error, '관심 종목 추가에 실패했습니다');
    return null;
  }
};
