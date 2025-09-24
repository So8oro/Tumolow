import { useState, useMemo } from 'react';
import { useRealtimeChart } from '@/features/realtimechart/api/realtimechart';
import { searchStocks, getRecommendedStocks } from '../lib/searchUtils';
import { SEARCH_CONFIG } from './constants';
import type { StockSearchResult } from './types';
import { useLocation } from 'react-router-dom';

export type { StockSearchResult };

export const useStockSearch = (isModalOpen?: boolean) => {
  const [searchQuery, setSearchQuery] = useState('');
  const location = useLocation();
  const isHomePage = location.pathname === '/';
  const shouldPoll = isHomePage || isModalOpen; // 홈페이지이거나 검색 모달이 열려있을 때 폴링

  // 실시간 차트 데이터 가져오기
  const { data: realtimeChartData } = useRealtimeChart('거래대금', {
    refetchInterval: SEARCH_CONFIG.POLLING_INTERVAL,
    refetchIntervalInBackground: false, // 백그라운드에서는 폴링하지 않음
    enabled: shouldPoll, // 홈페이지이거나 검색 모달이 열려있을 때 활성화
  });

  const searchResults = useMemo(() => {
    return searchStocks(searchQuery, realtimeChartData?.Out ?? []);
  }, [searchQuery, realtimeChartData?.Out]);

  const recommendedStocks = useMemo(() => {
    return getRecommendedStocks(
      SEARCH_CONFIG.MAX_RECOMMENDED_STOCKS,
      realtimeChartData?.Out ?? [],
    );
  }, [realtimeChartData?.Out]);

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
