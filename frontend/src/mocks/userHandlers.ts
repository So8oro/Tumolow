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
];
