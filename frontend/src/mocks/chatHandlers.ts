import { http, HttpResponse } from 'msw';
import { BASE_URL } from '@mocks/constants';

export const chatHandlers = [
  http.post(`${BASE_URL}/api/chat`, async ({ request }) => {
    await new Promise(resolve => setTimeout(resolve, 1000));
    const { message } = (await request.json()) as { message: string };
    return HttpResponse.json({
      message: '"' + message + '" 에 대한 답변입니다.',
    });
  }),
];
