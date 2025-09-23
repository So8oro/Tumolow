import { useSuspenseQuery } from '@tanstack/react-query';
import { getInterestStock } from '@/entities/interestStock/model/requests';
const TEN_SECONDS_IN_MS = 1000 * 10;

export const useInterestStock = () => {
  const { data, error } = useSuspenseQuery({
    queryKey: ['interestStock'],
    queryFn: getInterestStock,
    staleTime: TEN_SECONDS_IN_MS,
    refetchInterval: TEN_SECONDS_IN_MS,
  });
  return { data, error };
};
