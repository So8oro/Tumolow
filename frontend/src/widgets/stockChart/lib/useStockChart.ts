import { useRef, useEffect, useMemo, useState, useCallback } from 'react';
import {
  useStockChartData,
  useStockMetadata,
} from '@/entities/stock/model/hooks';
import { buildMockCandles } from '../model/mockCandleGenerator';
import {
  toOHLC,
  getMaxHistoricalRange,
  deduplicateAndSort,
  CandleData,
} from './chartUtils';

export interface UseStockChartProps {
  stockCode: string;
  onDataLoad?: (data: CandleData[]) => void;
  onError?: (error: Error) => void;
}

export interface UseStockChartReturn {
  // 상태
  chartData: CandleData[];
  isLoading: boolean;
  error: Error | null;
  currentInterval: string;

  // 액션
  setCurrentInterval: (interval: string) => void;

  // 차트 옵션
  chartOptions: any;

  // 차트 참조
  chartRef: React.RefObject<any>;

  // 메타데이터
  stockMetadata: any;
}

export const useStockChart = ({
  stockCode,
  onDataLoad,
  onError,
}: UseStockChartProps): UseStockChartReturn => {
  const chartRef = useRef<any>(null);
  const stock = useStockMetadata(stockCode);

  // 내부 상태
  const initialLoaded = useRef(false);
  const allChartData = useRef<CandleData[]>([]);
  const isLoadingMore = useRef(false);
  const lastRequestTime = useRef(0);

  // 현재 선택된 interval 상태
  const [currentInterval, setCurrentInterval] = useState<string>('1min');
  const previousInterval = useRef<string>('');

  // 데이터 훅
  const {
    data: chartData = [],
    isLoading,
    error,
  } = useStockChartData(stockCode, currentInterval);

  // interval 변경 시 차트 데이터 초기화
  useEffect(() => {
    if (previousInterval.current !== currentInterval) {
      allChartData.current = [];
      isLoadingMore.current = false;
      lastRequestTime.current = 0;
      previousInterval.current = currentInterval;
      console.log('useStockChart interval 변경:', {
        previousInterval: previousInterval.current,
        newInterval: currentInterval,
      });
    }
  }, [currentInterval]);

  // 디버깅: 현재 interval과 데이터 상태 로그
  console.log('차트 데이터 상태:', {
    currentInterval,
    chartDataLength: chartData.length,
    stockCode,
    chartDataFirst: chartData[0],
    chartDataLast: chartData[chartData.length - 1],
  });

  // 목업 데이터 생성 (실제 데이터가 없을 때 사용)
  const mockData = useMemo(() => {
    const mockResult = buildMockCandles({
      stockCode,
      interval: currentInterval as any,
      count: 100,
    });
    console.log('목업 데이터 생성:', {
      currentInterval,
      mockDataLength: mockResult.Out.length,
      firstCandle: mockResult.Out[0],
      lastCandle: mockResult.Out[mockResult.Out.length - 1],
    });
    return mockResult.Out;
  }, [stockCode, currentInterval]);

  // 실제 데이터가 있으면 사용하고, 없으면 목업 데이터 사용
  const finalChartData = chartData.length > 0 ? chartData : mockData;

  // 실제 데이터의 시간 간격 확인
  let actualTimeDiff = 0;
  if (finalChartData.length >= 2) {
    actualTimeDiff = finalChartData[1].baseTime - finalChartData[0].baseTime;
  }

  console.log('최종 차트 데이터:', {
    currentInterval,
    usingRealData: chartData.length > 0,
    finalDataLength: finalChartData.length,
    actualTimeDiff,
    expectedInterval: currentInterval,
    firstData: finalChartData[0],
    lastData: finalChartData[finalChartData.length - 1],
  });

  // 과거 데이터 로딩 함수
  const loadMoreHistoricalData = useCallback(
    async (fromTime: number, toTime: number) => {
      if (isLoadingMore.current) return;

      // 디바운싱: 500ms 내에 연속 요청 방지
      const now = Date.now();
      const timeSinceLastRequest = now - lastRequestTime.current;
      if (timeSinceLastRequest < 500) {
        console.log('과거 데이터 요청 디바운싱:', { timeSinceLastRequest });
        return;
      }

      // 최대 일주일 전까지만 요청 제한
      const oneWeekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000; // 7일 전
      if (fromTime < oneWeekAgo) {
        console.log(
          '과거 데이터 요청 제한: 일주일 이전 데이터는 요청할 수 없습니다.',
          {
            fromTime: new Date(fromTime),
            oneWeekAgo: new Date(oneWeekAgo),
          },
        );
        return;
      }

      lastRequestTime.current = now;
      isLoadingMore.current = true;

      try {
        // 목업 데이터로 과거 데이터 생성 (최대 300개 요청)
        const historicalData = buildMockCandles({
          stockCode,
          interval: currentInterval as any,
          from: fromTime,
          to: toTime,
          count: 300,
        });

        console.log('과거 데이터 로딩:', {
          fromTime: new Date(fromTime),
          toTime: new Date(toTime),
          dataCount: historicalData.Out.length,
          currentDataCount: allChartData.current.length,
        });

        // 기존 데이터와 병합
        const newData = [...historicalData.Out, ...allChartData.current];
        allChartData.current = deduplicateAndSort(newData);

        // 차트 업데이트
        const chart = chartRef.current?.chart;
        if (chart) {
          const ohlcData = toOHLC(allChartData.current);
          chart.series[0].setData(ohlcData, true, false, true);
        }
      } catch (error) {
        console.error('과거 데이터 로딩 오류:', error);
      } finally {
        isLoadingMore.current = false;
      }
    },
    [stockCode, currentInterval],
  );

  // Highcharts 옵션
  const chartOptions = useMemo(() => {
    const ohlcData = toOHLC(finalChartData);

    return {
      // 전역 시간대 설정
      time: {
        timezone: 'Asia/Seoul',
        useUTC: false,
      },

      chart: {
        backgroundColor: 'transparent',
        style: { fontFamily: 'inherit' },
        height: 400,
        panning: {
          enabled: true,
          type: 'x',
        },
      },

      rangeSelector: {
        enabled: false, // rangeSelector 완전히 비활성화
      },

      credits: {
        enabled: false,
      },

      title: {
        text: '',
      },

      plotOptions: {
        candlestick: {
          upColor: '#ef4444',
          color: '#3b82f6',
          upLineColor: '#ef4444',
          lineColor: '#3b82f6',
        },
      },

      xAxis: {
        type: 'datetime',
        // 한국시간 기준으로 설정
        timezone: 'Asia/Seoul',
        minRange: 75 * 60 * 1000, // 최소 75분(1시간 15분) 범위로 제한
        events: {
          afterSetExtremes: function (e: any) {
            if (!isLoadingMore.current) {
              const { min, max, dataMin, dataMax, trigger } = e;

              console.log('차트 범위 변경:', {
                min: new Date(min),
                max: new Date(max),
                dataMin: new Date(dataMin),
                dataMax: new Date(dataMax),
                trigger,
                range: Math.round((max - min) / (60 * 1000)) + '분',
              });

              // 패닝/드래그/마우스휠로 왼쪽으로 이동했을 때 과거 데이터 로딩
              if (
                (trigger === 'pan' ||
                  trigger === 'drag' ||
                  trigger === 'mousewheel') &&
                min <= dataMin
              ) {
                const maxHistoricalRange =
                  getMaxHistoricalRange(currentInterval);
                const fromTime = min - maxHistoricalRange;
                const toTime = dataMin;

                console.log('과거 데이터 요청 조건 만족:', {
                  trigger,
                  interval: currentInterval,
                  min: new Date(min),
                  dataMin: new Date(dataMin),
                  fromTime: new Date(fromTime),
                  toTime: new Date(toTime),
                  requestedRange: `${Math.round(maxHistoricalRange / (60 * 1000))}분`,
                });

                loadMoreHistoricalData(fromTime, toTime);
              }
            }
          },
        },
      },

      navigator: {
        enabled: true,
        height: 40,
        margin: 5,
        maskFill: 'rgba(102, 133, 194, 0.3)',
        maskInside: true,
        outlineColor: '#CCCCCC',
        outlineWidth: 1,
        handles: {
          backgroundColor: '#FFFFFF',
          borderColor: '#CCCCCC',
          borderWidth: 1,
          height: 20,
          width: 8,
        },
      },

      scrollbar: {
        enabled: true,
        barBackgroundColor: '#F0F0F0',
        barBorderColor: '#CCCCCC',
        barBorderRadius: 0,
        barBorderWidth: 1,
        buttonBackgroundColor: '#F0F0F0',
        buttonBorderColor: '#CCCCCC',
        buttonBorderRadius: 0,
        buttonBorderWidth: 1,
        rifleColor: '#CCCCCC',
        trackBackgroundColor: '#F0F0F0',
        trackBorderColor: '#CCCCCC',
        trackBorderRadius: 0,
        trackBorderWidth: 1,
      },

      series: [
        {
          type: 'candlestick',
          name: stock?.data?.stockCode || '주식',
          data: ohlcData,
          dataGrouping: {
            enabled: false, // 데이터 그룹핑 비활성화
          },
        },
      ],
    };
  }, [
    finalChartData,
    stock?.data?.stockCode,
    loadMoreHistoricalData,
    currentInterval,
  ]);

  // 초기 데이터 설정
  useEffect(() => {
    if (finalChartData.length > 0 && allChartData.current.length === 0) {
      allChartData.current = [...finalChartData];
      console.log('초기 데이터 설정:', {
        dataLength: finalChartData.length,
        stockCode: stock?.data?.stockCode,
        isMockData: chartData.length === 0,
      });

      // 콜백 호출
      onDataLoad?.(finalChartData);
    }
  }, [finalChartData, chartData.length, stock?.data?.stockCode, onDataLoad]);

  // 데이터 업데이트 처리
  useEffect(() => {
    const chart = chartRef.current?.chart;
    if (!chart || allChartData.current.length === 0) return;

    const ohlcData = toOHLC(allChartData.current);

    // 차트 데이터 업데이트
    chart.series[0].setData(ohlcData, true, false, true);

    console.log('차트 데이터 업데이트 완료:', {
      dataLength: ohlcData.length,
      stockCode: stock?.data?.stockCode,
      isMockData: chartData.length === 0,
    });
  }, [allChartData.current, stock?.data?.stockCode]);

  // 에러 콜백 호출
  useEffect(() => {
    if (error) {
      onError?.(error);
    }
  }, [error, onError]);

  return {
    // 상태
    chartData: finalChartData,
    isLoading,
    error,
    currentInterval,

    // 액션
    setCurrentInterval,

    // 차트 옵션
    chartOptions,

    // 차트 참조
    chartRef,

    // 메타데이터
    stockMetadata: stock,
  };
};
