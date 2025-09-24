import { http, HttpResponse } from 'msw';
import { BASE_URL } from '@mocks/constants';
import {
  recentStockMock,
  RECENT_STOCK_LIST_KEY,
} from '@/entities/recentStock/model/constants';
import Cookies from 'js-cookie';
import { getCompanyName } from '@/entities/stock/model/masterFile';

export const recentStockHandlers = [
  http.get(`${BASE_URL}/api/my/stockrecent`, async () => {
    await new Promise(resolve => setTimeout(resolve, 1000));

    // 쿠키에서 최근 본 종목 코드들 가져오기
    const recentStockCodes = JSON.parse(
      Cookies.get(RECENT_STOCK_LIST_KEY) || '[]',
    );

    // 종목 코드들을 recentStockMock 형태로 변환
    const recentStocks = recentStockCodes.map((stockCode: string) => ({
      stockCode,
      price: (50000 + Math.random() * 950000).toFixed(0), // 랜덤 가격 (7자리 포함)
      change: ((Math.random() - 0.5) * 10000).toFixed(0), // 랜덤 변동가
      changeRate: ((Math.random() - 0.5) * 20).toFixed(2), // 랜덤 변동률
    }));

    return HttpResponse.json({ Out: recentStocks });
  }),
];
