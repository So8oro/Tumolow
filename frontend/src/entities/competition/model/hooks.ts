import { useSuspenseQuery, useQuery } from '@tanstack/react-query';
import {
  getCompetition,
  getCompetitionDetail,
} from '@/entities/competition/model/requests';
import { CompetitionStatus } from '@/entities/competition/model/response';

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

export const useCompetitionDetail = (competitionId: number) => {
  const { data } = useSuspenseQuery({
    queryKey: ['competitionDetail', competitionId],
    queryFn: () => getCompetitionDetail(competitionId),
  });
  return { data };
};

export const getCompetitionStatus = (
  startTime: number,
  endTime?: number,
): CompetitionStatus => {
  const now = Date.now();

  if (now < startTime) {
    return 'not_started';
  }

  if (endTime && now > endTime) {
    return 'completed';
  }

  return 'in_progress';
};
