import { useQuery } from '@tanstack/react-query';
import { getCashBalance } from '../api/cashBalanceApi';

export const useCashBalance = () => {
  return useQuery({
    queryKey: ['cashBalance'],
    queryFn: getCashBalance,
    staleTime: 30 * 1000, // 30초
    gcTime: 5 * 60 * 1000, // 5분
    refetchOnWindowFocus: true,
    retry: false,
    throwOnError: false, // 에러가 발생해도 컴포넌트가 깨지지 않도록
  });
};
