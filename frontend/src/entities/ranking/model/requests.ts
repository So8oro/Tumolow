import { api } from '@/shared/api/api';
import { handleFetchError } from '@/shared';
import { RankingResponse } from '@/entities/ranking/model/response';

export const getCurrentRanking = async () => {
  try {
    const response = await api.get('/api/competitions/current/rank');
    return response.data as RankingResponse;
  } catch (error) {
    return null;
  }
};
