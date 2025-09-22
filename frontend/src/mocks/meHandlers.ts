import { http, HttpResponse } from 'msw';
import { BASE_URL } from '@mocks/constants';

export const meHandlers = [
  // 사용자 정보 조회만 유지
  http.get(`${BASE_URL}/api/users/me`, async () => {
    return HttpResponse.json({
      data: {
        userId: 1,
        nickname: '테스트유저',
      },
    });
  }),
];