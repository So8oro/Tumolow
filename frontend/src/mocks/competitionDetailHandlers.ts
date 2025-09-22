import { http, HttpResponse } from 'msw';
import { mockCompetitionDetails } from '@/entities/competition/model/constants';
import { BASE_URL } from '@mocks/constants';

export const competitionDetailHandlers = [
  http.get(`${BASE_URL}/api/competitions/:competitionId`, ({ params }) => {
    const { competitionId } = params as { competitionId: string };

    const competition = mockCompetitionDetails[Number(competitionId)];
    console.log('competition', competition);

    if (!competition) {
      return new HttpResponse(null, { status: 404 });
    }

    return HttpResponse.json(competition);
  }),
];
