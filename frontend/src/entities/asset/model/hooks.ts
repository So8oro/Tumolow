/**
 * 자산 관련 커스텀 훅들
 */

import { useQuery } from '@tanstack/react-query';
import { getCashBalance, getHoldings } from './api';

const TEN_SECONDS_IN_MS = 1000 * 10;

// 예수금 조회 훅
export const useCashBalance = () => {
  const { data } = useQuery({
    queryKey: ['cashBalance'],
    queryFn: getCashBalance,
    staleTime: TEN_SECONDS_IN_MS,
    retry: false,
  });

  return { data };
};

// 보유종목 조회 훅
export const useHoldings = () => {
  const { data, isLoading, error } = useQuery({
    queryKey: ['holdings'],
    queryFn: getHoldings,
    staleTime: TEN_SECONDS_IN_MS,
    retry: false,
  });

  return { data, isLoading, error };
};

// 자산 데이터를 함께 조회하는 훅
export const useAssetsData = () => {
  const cashBalanceQuery = useCashBalance();
  const holdingsQuery = useHoldings();

  return {
    cashBalance: cashBalanceQuery.data,
    holdings: holdingsQuery.data,
    isLoading: false, // Suspense 모드에서는 로딩 상태가 없음
    isError: false, // Suspense 모드에서는 에러가 throw됨
    error: null,
    refetch: () => {
      // Suspense 모드에서는 refetch가 필요 없음
    },
  };
};
