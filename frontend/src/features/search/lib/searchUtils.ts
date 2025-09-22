import { masterFile } from '@/entities/stock/model/masterFile';
import { stockData } from '@/widgets/realtimechart/model/stockdata';
import type { StockSearchResult } from '../model/types';

/**
 * 마스터파일에서 종목을 검색하고 실시간 데이터와 매칭
 */
export const searchStocks = (
  query: string,
  realtimeData: typeof stockData.Out
): StockSearchResult[] => {
  if (!query.trim()) {
    return [];
  }

  const searchQuery = query.toLowerCase().trim();
  
  return masterFile
    .filter(stock => 
      stock.companyName.toLowerCase().includes(searchQuery) ||
      stock.stockCode.includes(searchQuery)
    )
    .map(stock => {
      const realtimeStock = realtimeData.find(item => item.stockCode === stock.stockCode);
      
      return {
        stockCode: stock.stockCode,
        companyName: stock.companyName,
        price: realtimeStock?.price,
        changeRate: realtimeStock?.changeRate,
        change: realtimeStock?.change,
      };
    });
};

/**
 * 추천 검색어 생성 (상위 N개 종목)
 */
export const getRecommendedStocks = (
  count: number,
  realtimeData: typeof stockData.Out
): StockSearchResult[] => {
  return masterFile.slice(0, count).map(stock => {
    const realtimeStock = realtimeData.find(item => item.stockCode === stock.stockCode);
    
    return {
      stockCode: stock.stockCode,
      companyName: stock.companyName,
      price: realtimeStock?.price,
      changeRate: realtimeStock?.changeRate,
      change: realtimeStock?.change,
    };
  });
};

/**
 * 가격 포맷팅
 */
export const formatPrice = (price: number): string => {
  return `${price.toLocaleString()}원`;
};

/**
 * 등락률 포맷팅
 */
export const formatChangeRate = (changeRate: number): string => {
  const sign = changeRate >= 0 ? '+' : '';
  return `${sign}${changeRate.toFixed(2)}%`;
};

/**
 * 등락률 색상 클래스 반환
 */
export const getChangeRateColorClass = (changeRate: number): string => {
  return changeRate >= 0 ? 'text-red-500' : 'text-blue-500';
};
