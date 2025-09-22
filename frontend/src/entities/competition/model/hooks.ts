import { useSuspenseQuery } from '@tanstack/react-query';
import { getCompetition } from '@/entities/competition/model/requests';
const TEN_MINUTES_IN_MS = 1000 * 60 * 10;

export const useCompetition = () => {
  const { data } = useSuspenseQuery({
    queryKey: ['competition'],
    queryFn: getCompetition,
    staleTime: TEN_MINUTES_IN_MS,
    refetchInterval: TEN_MINUTES_IN_MS,
  });

  return { data };
};
