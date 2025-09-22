import { http, HttpResponse } from 'msw';
import { BASE_URL } from '@mocks/constants';

export const userHandlers = [
  http.get(`${BASE_URL}/api/users/me`, async () => {
    await new Promise(resolve => setTimeout(resolve, 1000));
    return HttpResponse.json({
      id: 'abc-123',
      nickname: 'John',
    });
  }),

  http.get(`${BASE_URL}/api/cash-balance`, async () => {
    await new Promise(resolve => setTimeout(resolve, 500));
    return HttpResponse.json({
      cashBalance: 10000000, // 1천만원
    });
  }),
];
