import { api } from '@/shared/api/api';
import { RankingResponse } from '@/entities/ranking/model/response';

export const getCurrentRanking = async () => {
  const response = await api.get('/api/competitions/current/rank');
  return response.data as RankingResponse;
};
