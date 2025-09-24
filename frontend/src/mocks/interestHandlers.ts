import { http, HttpResponse } from 'msw';
import { BASE_URL } from '@mocks/constants';
import { interestStockMock } from '@/widgets/sidebar/model/mocks';

type PostWatchlistBody = { stockCode: string };
type WatchlistResponse = { stockCode: string };

export const interestHandlers = [
  http.get(`${BASE_URL}/api/my/watchlist`, async () => {
    await new Promise(resolve => setTimeout(resolve, 1000));
    return HttpResponse.json(interestStockMock);
  }),
  http.post<never, PostWatchlistBody, WatchlistResponse>(
    `${BASE_URL}/api/my/watchlist`,
    async ({ request }) => {
      const { stockCode } = await request.json();
      return HttpResponse.json({ stockCode });
    },
  ),
  http.delete<never, { stockCode: string }, WatchlistResponse>(
    `${BASE_URL}/api/my/watchlist`,
    async ({ request }) => {
      const { stockCode } = await request.json();
      return HttpResponse.json({ stockCode });
    },
  ),
];
