import { http, HttpResponse } from 'msw';
import { BASE_URL } from '@mocks/constants';
import { interestStockMock } from '@/widgets/sidebar/model/mocks';

type PostWatchlistBody = { stockCode: string };
type WatchlistResponse = { stockCode: string };

export const interestHandlers = [
  http.get(`*/api/my/watchlist`, async () => {
    await new Promise(resolve => setTimeout(resolve, 1000));
    return HttpResponse.json({
      Out: interestStockMock,
    });
  }),
  http.post<never, PostWatchlistBody, WatchlistResponse>(
    '*/api/my/watchlist',
    async ({ request }) => {
      const { stockCode } = await request.json();
      return HttpResponse.json({ stockCode });
    },
  ),
  http.delete(`*/api/my/watchlist/:stockCode`, ({ params }) => {
    return HttpResponse.json({ stockCode: params.stockCode });
  }),
];
