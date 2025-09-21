import React, {
  useRef,
  useEffect,
  useMemo,
  useState,
  useCallback,
} from 'react';
import Highcharts from 'highcharts/highstock';
import HighchartsReact from 'highcharts-react-official';
import { Heart } from 'lucide-react';
import StockChartSkeleton from './Skeleton';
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
  getIntervalMs,
} from '../lib/chartUtils';
import { useTradeExecution } from '@/widgets/tradeExecution/api/useTradeExecution';

interface RealtimeStockChartProps {
  stockCode: string;
}

const RealtimeStockChart: React.FC<RealtimeStockChartProps> = ({
  stockCode,
}) => {
  const chartRef = useRef<any>(null);
  const stock = useStockMetadata(stockCode);

  // 내부 상태
  const initialLoaded = useRef(false);
  const allChartData = useRef<CandleData[]>([]);
  const isLoadingMore = useRef(false);
  const lastRequestTime = useRef(0);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  // 현재 선택된 interval 상태
  const [currentInterval, setCurrentInterval] = useState<string>('1min');
  const previousInterval = useRef<string>('');

  // 데이터 훅
  const {
    data: chartData = [],
    isLoading,
    error,
  } = useStockChartData(stockCode, currentInterval);

  // 실시간 체결 정보 훅
  const { data: tradeExecutions = [] } = useTradeExecution(stockCode);

  // interval 변경 시 차트 데이터 초기화
  useEffect(() => {
    if (previousInterval.current !== currentInterval) {
      allChartData.current = [];
      isLoadingMore.current = false;
      lastRequestTime.current = 0;
      previousInterval.current = currentInterval;
      console.log('RealtimeStockChart interval 변경:', {
        previousInterval: previousInterval.current,
        newInterval: currentInterval,
      });
    }
  }, [currentInterval]);

  // 목업 데이터 생성 (기존 차트와 동일한 방식)
  const mockData = useMemo(() => {
    const mockResult = buildMockCandles({
      stockCode,
      interval: currentInterval as any,
      count: 100,
    });
    console.log('RealtimeStockChart 목업 데이터 생성:', {
      currentInterval,
      mockDataLength: mockResult.Out.length,
      firstCandle: mockResult.Out[0],
      lastCandle: mockResult.Out[mockResult.Out.length - 1],
    });
    return mockResult.Out;
  }, [stockCode, currentInterval]);

  // 실제 데이터가 있으면 사용하고, 없으면 목업 데이터 사용 (기존 차트와 동일)
  const finalChartData = chartData.length > 0 ? chartData : mockData;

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
        // 목업 데이터로 과거 데이터 생성 (기존 차트와 동일)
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

  // 실시간 데이터 업데이트 함수
  const updateRealtimeData = useCallback(() => {
    const chart = chartRef.current?.chart;
    if (!chart || !chart.series || !chart.series[0]) return;

    const series = chart.series[0];
    const data = series.options.data;

    if (!data || data.length === 0) return;

    const lastPoint = data[data.length - 1];
    const now = Date.now();

    // 새로운 시간대인지 확인 (선택된 인터벌에 맞게)
    const lastTime = lastPoint[0];
    const intervalMs = getIntervalMs(currentInterval);
    const currentIntervalTime = Math.floor(now / intervalMs) * intervalMs;

    if (currentIntervalTime > lastTime) {
      // 새로운 봉 생성 - 더 현실적인 가격 변동
      const basePrice = lastPoint[4]; // 이전 종가
      const priceVariation = (Math.random() - 0.5) * 1000; // ±500원 변동 (더 큰 변동폭)
      const newClose = Math.max(1000, basePrice + priceVariation);

      // 고가/저가를 더 현실적으로 계산
      const priceRange = Math.abs(newClose - basePrice);
      const minRange = Math.max(priceRange * 0.5, 100); // 최소 100원 변동
      const maxRange = Math.min(priceRange * 3, 2000); // 최대 2000원 변동

      const candleHigh =
        Math.max(basePrice, newClose) +
        (Math.random() * (maxRange - minRange) + minRange);
      const candleLow =
        Math.min(basePrice, newClose) -
        (Math.random() * (maxRange - minRange) + minRange);

      const newPoint = [
        currentIntervalTime,
        basePrice, // open = 이전 close
        candleHigh, // high
        candleLow, // low
        newClose, // close
      ];

      series.addPoint(newPoint, true, true);

      // 차트의 최대값을 현재 시간으로 유지
      const chart = chartRef.current?.chart;
      if (chart) {
        chart.xAxis[0].setExtremes(null, Date.now(), true, false);
      }

      console.log('새로운 실시간 봉 추가:', newPoint);
    } else {
      // 기존 봉 업데이트 - 현재 데이터의 가격 범위 내에서 변동
      const updatedLastPoint = data[data.length - 1];
      const basePrice = updatedLastPoint[4]; // 현재 종가
      const priceVariation = (Math.random() - 0.5) * 500; // ±250원 변동
      const newClose = Math.max(1000, basePrice + priceVariation);

      const updatedPoint = [
        updatedLastPoint[0],
        data[data.length - 2] ? data[data.length - 2][4] : updatedLastPoint[1], // open
        newClose >= updatedLastPoint[2] ? newClose : updatedLastPoint[2], // high
        newClose <= updatedLastPoint[3] ? newClose : updatedLastPoint[3], // low
        newClose, // close
      ];

      // 기존 데이터 업데이트
      series.options.data[data.length - 1] = updatedPoint;
      series.setData(data, true, false, true);

      console.log('실시간 봉 업데이트:', updatedPoint);
    }
  }, [currentInterval]);

  // Highcharts 옵션 (기존 차트와 동일)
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
        events: {
          load() {
            const chart = this;
            console.log('실시간 차트 로드 완료');

            // 실시간 업데이트 시작
            intervalRef.current = setInterval(() => {
              updateRealtimeData();
            }, 1000); // 1초마다 업데이트
          },
        },
      },

      rangeSelector: {
        enabled: false,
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
        timezone: 'Asia/Seoul',
        minRange: 75 * 60 * 1000, // 최소 75분(1시간 15분) 범위로 제한
        max: Date.now(), // 현재 시간을 최대값으로 설정하여 미래로 이동 방지
        // 실시간으로 최대값 업데이트
        getExtremes: function (this: any): any {
          const extremes: any = this.getExtremes();
          const now = Date.now();
          if (extremes.max > now) {
            extremes.max = now;
          }
          return extremes;
        },
        events: {
          afterSetExtremes: function (e: any) {
            if (!isLoadingMore.current) {
              const { min, max, dataMin, dataMax, trigger } = e;
              const now = Date.now();

              console.log('차트 범위 변경:', {
                min: new Date(min),
                max: new Date(max),
                dataMin: new Date(dataMin),
                dataMax: new Date(dataMax),
                trigger,
                range: Math.round((max - min) / (60 * 1000)) + '분',
                now: new Date(now),
              });

              // 미래로 이동하려는 경우 방지
              if (max > now) {
                console.log('미래로 이동 방지:', {
                  max: new Date(max),
                  now: new Date(now),
                  trigger,
                });

                // 차트를 현재 시간으로 되돌리기
                (this as any).setExtremes(min, now, true, false);
                return;
              }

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
            enabled: false, // 데이터 그룹핑 비활성화 (기존 차트와 동일)
          },
        },
      ],
    };
  }, [
    finalChartData,
    stock?.data?.stockCode,
    loadMoreHistoricalData,
    currentInterval,
    updateRealtimeData,
  ]);

  // 초기 데이터 설정
  useEffect(() => {
    if (finalChartData.length > 0 && allChartData.current.length === 0) {
      allChartData.current = [...finalChartData];
      console.log('RealtimeStockChart 초기 데이터 설정:', {
        dataLength: finalChartData.length,
        stockCode: stock?.data?.stockCode,
        isMockData: chartData.length === 0,
      });
    }
  }, [finalChartData, chartData.length, stock?.data?.stockCode]);

  // 데이터 업데이트 처리
  useEffect(() => {
    const chart = chartRef.current?.chart;
    if (!chart || allChartData.current.length === 0) return;

    const ohlcData = toOHLC(allChartData.current);

    // 차트 데이터 업데이트
    chart.series[0].setData(ohlcData, true, false, true);

    console.log('RealtimeStockChart 데이터 업데이트 완료:', {
      dataLength: ohlcData.length,
      stockCode: stock?.data?.stockCode,
      isMockData: chartData.length === 0,
    });
  }, [allChartData.current, stock?.data?.stockCode]);

  // 컴포넌트 언마운트 시 인터벌 정리
  useEffect(() => {
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, []);

  // 로딩 상태일 때 스켈레톤 표시
  if (isLoading) {
    return <StockChartSkeleton />;
  }

  // 에러 상태일 때 에러 메시지 표시
  if (error) {
    return (
      <div className="flex h-full flex-col items-center justify-center rounded-2xl bg-white shadow-sm ring-1 ring-gray-100">
        <div className="text-center">
          <h3 className="text-lg font-semibold text-gray-900">
            차트 로딩 오류
          </h3>
          <p className="mt-2 text-sm text-gray-600">{error.message}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col overflow-hidden rounded-xl border border-gray-300 bg-white shadow-sm">
      <div className="flex items-center justify-between px-4 py-3">
        <div className="flex items-center gap-3">
          <h3 className="text-[15px] font-semibold text-gray-900">
            실시간 차트
          </h3>
          <div className="flex items-center gap-1 rounded-full bg-green-100 px-2 py-1 text-xs text-green-700">
            <div className="h-2 w-2 animate-pulse rounded-full bg-green-500"></div>
            실시간
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button className="flex items-center gap-1 rounded-full bg-gray-100 px-3 py-1.5 text-sm text-gray-700 transition hover:bg-gray-200">
            <Heart className="h-4 w-4" />
            관심
          </button>
        </div>
      </div>

      {/* 커스텀 타임프레임 선택 버튼 */}
      <div className="flex items-center gap-2 border-b border-gray-100 px-4 py-2">
        {[
          { key: '1min', label: '1분' },
          { key: '5min', label: '5분' },
          { key: '15min', label: '15분' },
          { key: '30min', label: '30분' },
          { key: '60min', label: '60분' },
          { key: 'day', label: '1일' },
          { key: 'week', label: '1주' },
          { key: 'month', label: '1달' },
        ].map(({ key, label }) => (
          <button
            key={key}
            onClick={() => {
              console.log('실시간 차트 버튼 클릭:', {
                key,
                label,
                currentInterval,
              });
              setCurrentInterval(key);
            }}
            className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
              currentInterval === key
                ? 'bg-blue-500 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="flex-1">
        <HighchartsReact
          ref={chartRef}
          highcharts={Highcharts}
          constructorType="stockChart"
          options={chartOptions as any}
          oneToOne
          allowChartUpdate={false}
          aria-label="실시간 주식 차트"
        />
      </div>
    </div>
  );
};

export default RealtimeStockChart;
