import { useSuspenseQuery } from '@tanstack/react-query';
import { getRealtimeChart } from '@/features/realtimechart/api/request';
import { RealtimeChartResponse } from '@/widgets/realtimechart/model/realtimechartTypes';

export function useRealtimeChart(sortBy: string) {
  return useSuspenseQuery<RealtimeChartResponse>({
    queryKey: ['realtimeChart', sortBy],
    queryFn: () => getRealtimeChart(sortBy),
     // 5초간 캐시된 데이터 사용 (폴링은 계속)
    staleTime: 5000,
     // 5초마다 자동 새로고침
    refetchInterval: 5000,
     // 백그라운드에서도 폴링 계속
    refetchIntervalInBackground: true,
    // 재시도 횟수
    retry: 3,
  });
}
