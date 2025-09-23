import { http, HttpResponse } from 'msw';
import { BASE_URL } from '@mocks/constants';
import { mockRankingData } from '@/entities/ranking/model/constants';

export const rankingHandlers = [
  http.get(`${BASE_URL}/api/competitions/current/rank`, async () => {
    await new Promise(resolve => setTimeout(resolve, 1000));
    return HttpResponse.json(mockRankingData);
  }),
];
