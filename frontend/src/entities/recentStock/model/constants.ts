import { RecentStockResponse } from '@/entities/recentStock/model/response';

export const RECENT_STOCK_LIST_KEY = 'recentStockList';

export const recentStockMock: RecentStockResponse = {
  Out: [
    {
      stockCode: '005930',
      price: 60100,
      change: -900,
      changeRate: -1.48,
    },
    {
      stockCode: '004170',
      price: 2850,
      change: 50,
      changeRate: 1.78,
    },
    {
      stockCode: '004490',
      price: 2850,
      change: 50,
      changeRate: 1.78,
    },
  ],
};
