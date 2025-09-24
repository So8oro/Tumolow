import { useQuery } from '@tanstack/react-query';
import { getInterestStock } from '@/entities/interestStock/model/requests';
const TEN_SECONDS_IN_MS = 1000 * 10;

export const useInterestStock = () => {
  const { data, error } = useQuery({
    queryKey: ['interestStock'],
    queryFn: getInterestStock,
    staleTime: TEN_SECONDS_IN_MS,
    refetchInterval: TEN_SECONDS_IN_MS,
    retry: false,
  });
  return { data, error };
};
