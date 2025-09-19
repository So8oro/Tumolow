import { http, HttpResponse } from 'msw';
import { BASE_URL } from '@mocks/constants';
import { recentStockMock } from '@/entities/recentStock/model/constants';

export const recentStockHandlers = [
  http.get(`${BASE_URL}/api/my/stockrecent`, async () => {
    await new Promise(resolve => setTimeout(resolve, 1000));
    return HttpResponse.json(recentStockMock);
  }),
];
