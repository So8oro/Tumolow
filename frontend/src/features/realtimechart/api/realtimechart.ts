import { useSuspenseQuery } from '@tanstack/react-query';
import { getRealtimeChart } from '@/features/realtimechart/api/request';

const FIVE_SECONDS_IN_MS = 5 * 1000;

export const useRealtimeChart = (sortBy: string = '거래대금', options?: {
  refetchInterval?: number;
  refetchIntervalInBackground?: boolean;
}) => {
  const { data } = useSuspenseQuery({
    queryKey: ['realtimeChart', sortBy],
    queryFn: () => getRealtimeChart(sortBy),
    staleTime: 0, // 데이터를 즉시 stale로 처리
    gcTime: 0, // 가비지 컬렉션 시간을 0으로 설정하여 캐시하지 않음
    refetchInterval: options?.refetchInterval ?? FIVE_SECONDS_IN_MS, // 5초마다 자동 갱신
    refetchIntervalInBackground: options?.refetchIntervalInBackground ?? true, // 백그라운드에서도 갱신
    retry: 3,
  });
  return { data };
};
