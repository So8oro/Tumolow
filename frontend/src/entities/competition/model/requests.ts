import { api } from '@/shared/api/api';
import {
  CompetitionResponse,
  CompetitionDetailResponse,
} from '@/entities/competition/model/response';

export const getCompetition = async () => {
  const response = await api.get('/api/competitions');
  return response.data as CompetitionResponse;
};

export const getCompetitionDetail = async (
  competitionId: number,
): Promise<CompetitionDetailResponse> => {
  const response = await api.get(`/api/competitions/${competitionId}`);
  return response.data;
};
