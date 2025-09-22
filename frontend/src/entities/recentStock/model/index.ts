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
    Cookie.set(RECENT_STOCK_LIST_KEY, JSON.stringify(newList));
    return newList;
  }
  return [];
};
