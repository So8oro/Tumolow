import { http, HttpResponse } from 'msw';
import { BASE_URL } from '@mocks/constants';
import { mockRankingData } from '@/entities/ranking/model/constants';

export const rankingHandlers = [
  http.get(`${BASE_URL}/api/competitions/current/rank`, async () => {
    await new Promise(resolve => setTimeout(resolve, 1000));
    return HttpResponse.json(mockRankingData);
  }),

  // 주식 랭킹 API 추가
  http.get(`${BASE_URL}/api/stocks/ranking`, async ({ request }) => {
    const url = new URL(request.url);
    const sortBy = url.searchParams.get('sortBy') || 'amount';

    await new Promise(resolve => setTimeout(resolve, 500));
    return HttpResponse.json({
      data: [
        {
          stockCode: '005930',
          name: '삼성전자',
          price: 101450,
          change: 13550,
          changeRate: 15.4,
        },
        {
          stockCode: '000660',
          name: 'SK하이닉스',
          price: 125000,
          change: 5000,
          changeRate: 4.2,
        },
        {
          stockCode: '035420',
          name: 'NAVER',
          price: 180000,
          change: -2000,
          changeRate: -1.1,
        },
      ],
    });
  }),
];
