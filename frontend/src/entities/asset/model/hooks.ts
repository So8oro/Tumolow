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
  });
};
