import {
  getStockMetadata,
  getStockInitialCandle,
  getStockCandle,
} from '@/entities/stock/model/requests';
import {
  useSuspenseQuery,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { useCallback, useRef, useEffect, useState } from 'react';

const useStockMetadata = (stockCode: string) => {
  const { data, isLoading, error } = useQuery({
    queryKey: ['stockMetadata', stockCode],
    queryFn: () => getStockMetadata(stockCode),
  });
  return { data, isLoading, error };
};

const useStockInitialCandle = (stockCode: string, interval: string) => {
  const { data } = useSuspenseQuery({
    queryKey: ['stockInitialCandle', stockCode, interval],
    queryFn: () => getStockInitialCandle(stockCode, interval),
    staleTime: 0, // 데이터를 즉시 stale로 처리
    gcTime: 0, // 가비지 컬렉션 시간을 0으로 설정하여 캐시하지 않음
  });
  return { data };
};

const useStockCandle = (
  stockCode: string,
  interval: string,
  from: number,
  to: number,
) => {
  const { data } = useSuspenseQuery({
    queryKey: ['stockCandle', stockCode, interval, from, to],
    queryFn: () => getStockCandle(stockCode, interval, from, to),
    staleTime: 0, // 데이터를 즉시 stale로 처리
    gcTime: 0, // 가비지 컬렉션 시간을 0으로 설정하여 캐시하지 않음
  });
  return { data };
};

// 차트 데이터 관리를 위한 훅
const useStockChartData = (stockCode: string, interval: string) => {
  const currentRange = useRef<{ from: number; to: number } | null>(null);
  const isLoadingMore = useRef(false);
  const allLoadedData = useRef<any[]>([]);
  const [forceUpdate, setForceUpdate] = useState({});
  const lastRequestTime = useRef(0);
  const requestTimeout = useRef<NodeJS.Timeout | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const previousInterval = useRef<string>('');

  // 직접 API 호출로 캐싱 완전 비활성화
  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        setError(null);

        // interval이 변경되었을 때만 데이터 초기화
        if (previousInterval.current !== interval) {
          allLoadedData.current = [];
          currentRange.current = null;
          isLoadingMore.current = false;
          previousInterval.current = interval;
          console.log('Interval 변경 감지, 데이터 초기화:', {
            previousInterval: previousInterval.current,
            newInterval: interval,
          });
        }

        console.log('직접 API 요청:', { stockCode, interval });
        const data = await getStockInitialCandle(stockCode, interval);

        if (data?.Out) {
          allLoadedData.current = [...data.Out];
          console.log('직접 API 응답:', {
            interval,
            stockCode,
            count: data.Out.length,
            firstTime: data.Out[0]?.baseTime,
            lastTime: data.Out[data.Out.length - 1]?.baseTime,
          });
        }

        setForceUpdate({}); // 강제 리렌더링
      } catch (err) {
        console.error('API 요청 오류:', err);
        setError(err as Error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [stockCode, interval]);

  // 추가 데이터 로드를 위한 함수
  const fetchAdditionalData = useCallback(async () => {
    if (!currentRange.current) return null;

    console.log('추가 데이터 요청:', {
      stockCode,
      interval,
      from: currentRange.current.from,
      to: currentRange.current.to,
    });

    const result = await getStockCandle(
      stockCode,
      interval,
      currentRange.current.from,
      currentRange.current.to,
    );

    return result;
  }, [stockCode, interval]);

  // 차트 범위 변경 시 추가 데이터 요청
  const handleRangeChange = useCallback(
    async (event: {
      min: number;
      max: number;
      trigger: string;
      scale: number;
    }) => {
      // 너무 빈번한 요청 방지
      if (isLoadingMore.current) return;

      const { min, max, trigger } = event;

      // 현재 로드된 모든 데이터 범위 확인
      const currentData = allLoadedData.current;
      if (currentData.length === 0) return;

      const dataMin = Math.min(
        ...currentData.map((item: any) => Number(item.baseTime)),
      );
      const dataMax = Math.max(
        ...currentData.map((item: any) => Number(item.baseTime)),
      );

      console.log('차트 범위 변경 감지:', {
        min,
        max,
        dataMin,
        dataMax,
        trigger,
        currentDataLength: currentData.length,
        minTime: new Date(min),
        maxTime: new Date(max),
        dataMinTime: new Date(dataMin),
        dataMaxTime: new Date(dataMax),
      });

      // 패닝/드래그 시에만 과거 데이터 요청
      if (trigger === 'pan' || trigger === 'drag') {
        // 기존 타이머 취소
        if (requestTimeout.current) {
          clearTimeout(requestTimeout.current);
        }

        // 디바운싱: 300ms 내에 연속 요청 방지
        const now = Date.now();
        const timeSinceLastRequest = now - lastRequestTime.current;

        if (timeSinceLastRequest < 300) {
          console.log('요청 디바운싱:', { timeSinceLastRequest });
          return;
        }

        // 과거 데이터 요청 (min이 dataMin보다 작은 경우)
        if (min < dataMin) {
          lastRequestTime.current = now;
          isLoadingMore.current = true;

          try {
            // 차트 범위의 2배만큼 과거 데이터 요청 (충분한 버퍼 제공)
            const chartRange = max - min;
            const bufferRange = chartRange * 2; // 차트 범위의 2배
            const from = min - bufferRange;
            const to = dataMin;

            currentRange.current = { from, to };

            console.log('과거 데이터 요청:', {
              from,
              to,
              fromTime: new Date(from),
              toTime: new Date(to),
              bufferRange,
              chartRange,
            });

            const result = await fetchAdditionalData();
            console.log('fetchAdditionalData 결과:', result);

            // 결과를 직접 처리
            if (result?.Out) {
              const newData = result.Out;
              const existingData = allLoadedData.current;

              console.log('직접 데이터 병합 (과거):', {
                newCount: newData.length,
                existingCount: existingData.length,
              });

              // 중복 제거 및 병합
              const mergedData = [...existingData, ...newData];
              const uniqueData = mergedData.filter(
                (item, index, self) =>
                  index === self.findIndex(t => t.baseTime === item.baseTime),
              );

              // 시간순 정렬
              allLoadedData.current = uniqueData.sort(
                (a, b) => Number(a.baseTime) - Number(b.baseTime),
              );

              console.log('직접 데이터 병합 완료 (과거):', {
                totalCount: allLoadedData.current.length,
                newDataMin: Math.min(
                  ...allLoadedData.current.map((item: any) =>
                    Number(item.baseTime),
                  ),
                ),
                newDataMax: Math.max(
                  ...allLoadedData.current.map((item: any) =>
                    Number(item.baseTime),
                  ),
                ),
              });

              // 강제 리렌더링 트리거
              setForceUpdate({});
            }
          } catch (error) {
            console.error('차트 데이터 로드 오류:', error);
          } finally {
            isLoadingMore.current = false;
          }
        }
      }
    },
    [stockCode, interval, fetchAdditionalData],
  );

  // 반환되는 데이터 로그
  console.log('useStockChartData 반환:', {
    interval,
    stockCode,
    dataLength: allLoadedData.current.length,
    isLoading,
    firstData: allLoadedData.current[0],
    lastData: allLoadedData.current[allLoadedData.current.length - 1],
  });

  return {
    data: allLoadedData.current,
    handleRangeChange,
    isLoading,
    error,
  };
};

export {
  useStockMetadata,
  useStockInitialCandle,
  useStockCandle,
  useStockChartData,
};
