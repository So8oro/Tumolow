import { useQuery } from '@tanstack/react-query';
import { getRecentStock } from '@/entities/recentStock/model/requests';
const FIVE_MINUTES_IN_MS = 1000 * 60 * 5;

export const useRecentStock = () => {
  const { data } = useQuery({
    queryKey: ['recentStock'],
    queryFn: getRecentStock,
    staleTime: FIVE_MINUTES_IN_MS,
    refetchInterval: FIVE_MINUTES_IN_MS,
    retry: false,
  });

  return { data };
};
