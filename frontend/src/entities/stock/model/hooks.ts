import {
  getStockMetadata,
  getStockInitialCandle,
  getStockCandle,
} from '@/entities/stock/model/requests';
import { useSuspenseQuery, useQuery } from '@tanstack/react-query';
import { useCallback, useRef } from 'react';

const useStockMetadata = (stockCode: string) => {
  const { data } = useSuspenseQuery({
    queryKey: ['stockMetadata', stockCode],
    queryFn: () => getStockMetadata(stockCode),
  });
  return { data };
};

const useStockInitialCandle = (stockCode: string, interval: string) => {
  const { data } = useSuspenseQuery({
    queryKey: ['stockInitialCandle', stockCode, interval],
    queryFn: () => getStockInitialCandle(stockCode, interval),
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
  });
  return { data };
};

// 차트 데이터 관리를 위한 훅
const useStockChartData = (stockCode: string, interval: string) => {
  const currentRange = useRef<{ from: number; to: number } | null>(null);
  const isLoadingMore = useRef(false);

  // 초기 데이터 로드
  const { data: initialData } = useSuspenseQuery({
    queryKey: ['stockInitialCandle', stockCode, interval],
    queryFn: () => getStockInitialCandle(stockCode, interval),
  });

  // 추가 데이터 로드를 위한 쿼리 (수동 실행)
  const { data: additionalData, refetch: fetchAdditionalData } = useQuery({
    queryKey: ['stockCandle', stockCode, interval],
    queryFn: () => {
      if (!currentRange.current) return null;
      return getStockCandle(
        stockCode,
        interval,
        currentRange.current.from,
        currentRange.current.to,
      );
    },
    enabled: false, // 수동으로 실행
  });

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
      
      // 현재 데이터 범위 확인
      const currentData = initialData?.Out || [];
      if (currentData.length === 0) return;

      const dataMin = Math.min(...currentData.map((item: any) => Number(item.baseTime)));
      const dataMax = Math.max(...currentData.map((item: any) => Number(item.baseTime)));

      // 새로운 범위가 현재 데이터 범위를 벗어나는지 확인
      const needsMoreData = min < dataMin || max > dataMax;

      if (needsMoreData && trigger === 'pan') {
        isLoadingMore.current = true;

        try {
          // 과거 데이터 요청 (min이 dataMin보다 작은 경우)
          if (min < dataMin) {
            const from = min;
            const to = dataMin;
            currentRange.current = { from, to };
            await fetchAdditionalData();
          }

          // 미래 데이터 요청 (max가 dataMax보다 큰 경우)
          if (max > dataMax) {
            const from = dataMax;
            const to = max;
            currentRange.current = { from, to };
            await fetchAdditionalData();
          }
        } catch (error) {
          console.error('차트 데이터 로드 오류:', error);
        } finally {
          isLoadingMore.current = false;
        }
      }
    },
    [stockCode, interval, initialData, fetchAdditionalData],
  );

  // 데이터 병합
  const mergedData = useCallback(() => {
    const initial = initialData?.Out || [];
    const additional = additionalData?.Out || [];
    
    // 중복 제거 및 정렬
    const allData = [...initial, ...additional];
    const uniqueData = allData.filter((item, index, self) => 
      index === self.findIndex(t => t.baseTime === item.baseTime)
    );
    
    return uniqueData.sort((a, b) => Number(a.baseTime) - Number(b.baseTime));
  }, [initialData, additionalData]);

  return {
    data: mergedData(),
    handleRangeChange,
    isLoading: isLoadingMore.current,
  };
};

export { useStockMetadata, useStockInitialCandle, useStockCandle, useStockChartData };
