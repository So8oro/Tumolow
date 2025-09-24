import { useQuery } from '@tanstack/react-query';
import { getRealtimeChart } from '@/features/realtimechart/api/request';
import { useEffect, useState } from 'react';

const FIVE_SECONDS_IN_MS = 5 * 1000;

export const useRealtimeChart = (
  sortBy: string = '거래대금',
  options?: {
    refetchInterval?: number;
    refetchIntervalInBackground?: boolean;
    enabled?: boolean;
  },
) => {
  const [isPageVisible, setIsPageVisible] = useState(true);

  // 페이지 가시성 감지
  useEffect(() => {
    const handleVisibilityChange = () => {
      setIsPageVisible(!document.hidden);
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  const { data } = useQuery({
    queryKey: ['realtimeChart', sortBy],
    queryFn: () => getRealtimeChart(sortBy),
    staleTime: 0, // 데이터를 즉시 stale로 처리
    gcTime: 0, // 가비지 컬렉션 시간을 0으로 설정하여 캐시하지 않음
    refetchInterval:
      isPageVisible && options?.enabled !== false
        ? (options?.refetchInterval ?? FIVE_SECONDS_IN_MS)
        : 0, // 페이지가 보이고 활성화되어 있을 때만 폴링
    refetchIntervalInBackground: false, // 백그라운드에서는 폴링하지 않음
    retry: false,
  });
  return { data };
};
