import { useQuery } from '@tanstack/react-query';
import { getCurrentRanking } from '@/entities/ranking/model/requests';
const TEN_MINUTES_IN_MS = 1000 * 60 * 10;

export const useCurrentRanking = () => {
  const { data } = useQuery({
    queryKey: ['currentRanking'],
    queryFn: getCurrentRanking,
    staleTime: TEN_MINUTES_IN_MS,
    refetchInterval: TEN_MINUTES_IN_MS,
    retry: false,
  });

  return { data };
};
