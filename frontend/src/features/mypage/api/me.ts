import { useQuery } from '@tanstack/react-query';
import { getCashBalance, getHoldings } from './request';

// 예수금 조회 훅
export const useCashBalance = () => {
  return useQuery({
    queryKey: ['cashBalance'],
    queryFn: getCashBalance,
    staleTime: 5 * 60 * 1000, // 5분
  });
};

// 보유종목 조회 훅
export const useHoldings = () => {
  return useQuery({
    queryKey: ['holdings'],
    queryFn: getHoldings,
    staleTime: 5 * 60 * 1000, // 5분
  });
};
