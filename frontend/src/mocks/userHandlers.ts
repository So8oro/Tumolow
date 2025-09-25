import { http, HttpResponse } from 'msw';
import { BASE_URL } from '@mocks/constants';

export const userHandlers = [
  http.get(`${BASE_URL}/api/users/me`, async () => {
    await new Promise(resolve => setTimeout(resolve, 1000));
    return HttpResponse.json({
      data: {
        userId: 1,
        nickname: 'John',
      },
    });
  }),

  http.get(`${BASE_URL}/api/my/cashBalance`, async () => {
    await new Promise(resolve => setTimeout(resolve, 500));
    return HttpResponse.json({
      cashBalance: 10000000, // 1천만원
    });
  }),

  http.post(`${BASE_URL}/api/users/logout`, async () => {
    await new Promise(resolve => setTimeout(resolve, 500));
    return HttpResponse.json({
      message: '로그아웃되었습니다.',
    });
  }),
];
