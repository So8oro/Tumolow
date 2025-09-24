import { api } from '@/shared/api/api';
import { handleFetchError } from '@/shared';
import {
  CompetitionResponse,
  CompetitionDetailResponse,
} from '@/entities/competition/model/response';

export const getCompetition = async () => {
  try {
    const response = await api.get('/api/competitions');
    return response.data as CompetitionResponse;
  } catch (error) {
    handleFetchError(error, '대회 정보를 불러올 수 없습니다');
    return null;
  }
};

export const getCompetitionDetail = async (
  competitionId: number,
): Promise<CompetitionDetailResponse | null> => {
  try {
    const response = await api.get(`/api/competitions/${competitionId}`);
    return response.data;
  } catch (error) {
    handleFetchError(error, '대회 상세 정보를 불러올 수 없습니다');
    return null;
  }
};
