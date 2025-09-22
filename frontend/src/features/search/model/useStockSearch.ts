import { useState, useMemo } from 'react';
import { useRealtimeChart } from '@/features/realtimechart/api/realtimechart';
import { searchStocks, getRecommendedStocks } from '../lib/searchUtils';
import { SEARCH_CONFIG } from './constants';
import type { StockSearchResult } from './types';

export type { StockSearchResult };

export const useStockSearch = () => {
  const [searchQuery, setSearchQuery] = useState('');
  
  // 실시간 차트 데이터 가져오기
  const { data: realtimeChartData } = useRealtimeChart('거래대금', {
    refetchInterval: SEARCH_CONFIG.POLLING_INTERVAL,
    refetchIntervalInBackground: true,
  });

  const searchResults = useMemo(() => {
    return searchStocks(searchQuery, realtimeChartData.Out);
  }, [searchQuery, realtimeChartData.Out]);

  const recommendedStocks = useMemo(() => {
    return getRecommendedStocks(SEARCH_CONFIG.MAX_RECOMMENDED_STOCKS, realtimeChartData.Out);
  }, [realtimeChartData.Out]);

  const clearSearch = () => {
    setSearchQuery('');
  };

  return {
    searchQuery,
    setSearchQuery,
    searchResults,
    recommendedStocks,
    clearSearch,
  };
};
