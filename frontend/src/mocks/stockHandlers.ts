import { http, HttpResponse } from 'msw';
import { BASE_URL } from '@mocks/constants';
import { getStockMetadataResponse } from '@/entities/stock/model/response';

export const stockHandlers = [
  http.get(`${BASE_URL}/api/stocks/:stockCode/latest`, async ({ params }) => {
    const { stockCode } = params as { stockCode: string };
    await new Promise(resolve => setTimeout(resolve, 1000));
    return HttpResponse.json<getStockMetadataResponse>({
      stockCode,
      price: 101450,
      change: 13550,
      changeRate: 15.4,
      standard: 87900,
    });
  }),
];
