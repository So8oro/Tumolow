/**
 * 자산 관련 커스텀 훅들
 */

import { useQuery } from '@tanstack/react-query';
import { getCashBalance, getHoldings } from './api';

// 예수금 조회 훅
export const useCashBalance = () => {
  return useQuery({
    queryKey: ['cashBalance'],
    queryFn: getCashBalance,
    staleTime: 5 * 60 * 1000, // 5분
    retry: 3,
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
    // 개발 환경에서 폴백 확인을 위한 지연
    ...(process.env.NODE_ENV === 'development' && { 
      staleTime: 0,
      refetchOnMount: true,
    }),
  });
};

// 보유종목 조회 훅 (실시간 폴링)
export const useHoldings = () => {
  return useQuery({
    queryKey: ['holdings'],
    queryFn: getHoldings,
    staleTime: 0, // 항상 최신 데이터 요청
    refetchInterval: 5000, // 5초마다 폴링
    refetchIntervalInBackground: true, // 백그라운드에서도 폴링
    retry: 3,
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
    // 개발 환경에서 폴백 확인을 위한 지연
    ...(process.env.NODE_ENV === 'development' && { 
      refetchOnMount: true,
    }),
  });
};

// 자산 데이터를 함께 조회하는 훅
export const useAssetsData = () => {
  const cashBalanceQuery = useCashBalance();
  const holdingsQuery = useHoldings();
  
  return {
    cashBalance: cashBalanceQuery.data,
    holdings: holdingsQuery.data,
    isLoading: cashBalanceQuery.isLoading || holdingsQuery.isLoading,
    isError: cashBalanceQuery.isError || holdingsQuery.isError,
    error: cashBalanceQuery.error || holdingsQuery.error,
    refetch: () => {
      cashBalanceQuery.refetch();
      holdingsQuery.refetch();
    },
  };
};
