import { useSuspenseQuery } from '@tanstack/react-query';
import { getRecentStock } from '@/entities/recentStock/model/requests';
const FIVE_MINUTES_IN_MS = 1000 * 60 * 5;

export const useRecentStock = () => {
  const { data } = useSuspenseQuery({
    queryKey: ['recentStock'],
    queryFn: getRecentStock,
    staleTime: FIVE_MINUTES_IN_MS,
  });

  return { data };
};
