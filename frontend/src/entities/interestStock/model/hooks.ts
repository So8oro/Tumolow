import { useQuery } from '@tanstack/react-query';
import { getInterestStock } from '@/entities/interestStock/model/requests';
const TEN_MINUTES_IN_MS = 1000 * 60 * 10;

export const useInterestStock = () => {
  const { data, error } = useQuery({
    queryKey: ['interestStock'],
    queryFn: getInterestStock,
    staleTime: TEN_MINUTES_IN_MS,
    refetchInterval: TEN_MINUTES_IN_MS,
    retry: false,
  });
  return { data, error };
};
