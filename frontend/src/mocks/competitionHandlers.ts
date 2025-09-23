import { http, HttpResponse } from 'msw';
import { BASE_URL } from '@mocks/constants';
import { mockCompetitions } from '@/entities/competition/model/constants';
export const competitionHandlers = [
  http.get(`${BASE_URL}/api/competitions`, async () => {
    await new Promise(resolve => setTimeout(resolve, 1000));
    return HttpResponse.json({ Out: mockCompetitions });
  }),
];
