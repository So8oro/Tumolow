import Cookie from 'js-cookie';
import { RECENT_STOCK_LIST_KEY } from '@/entities/recentStock/model/constants';

export const getRecentStockList = () => {
  const stored = Cookie.get(RECENT_STOCK_LIST_KEY);
  if (stored) {
    return JSON.parse(stored);
  }
};

export const removeRecentStock = (stockCode: string) => {
  const stored = Cookie.get(RECENT_STOCK_LIST_KEY);
  if (stored) {
    const list = JSON.parse(stored);
    const newList = list.filter((code: string) => stockCode !== code);

    if (newList.length === 0) {
      Cookie.remove(RECENT_STOCK_LIST_KEY);
    } else {
      Cookie.set(RECENT_STOCK_LIST_KEY, JSON.stringify(newList), {
        expires: 7,
      });
    }
    return newList;
  }
  return [];
};
