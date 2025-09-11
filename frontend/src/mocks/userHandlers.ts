import { http, HttpResponse } from 'msw';

const BASE_URL = process.env.API_URL || 'http://localhost:8080';

export const userHandlers = [
  http.get(`${BASE_URL}/api/users/me`, async () => {
    await new Promise(resolve => setTimeout(resolve, 1000));
    return HttpResponse.json({
      id: 'abc-123',
      nickname: 'John',
    });
  }),
];
