import { api } from '@/shared/api/api';
import { CompetitionResponse } from '@/entities/competition/model/response';

export const getCompetition = async () => {
  const response = await api.get('/api/competitions');
  return response.data as CompetitionResponse;
};
