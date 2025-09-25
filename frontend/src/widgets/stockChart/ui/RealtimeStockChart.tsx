import React, {
  useRef,
  useEffect,
  useMemo,
  useState,
  useCallback,
} from 'react';
import Highcharts from 'highcharts/highstock';
import HighchartsReact from 'highcharts-react-official';
import StockChartSkeleton from './Skeleton';
import {
  useStockChartData,
  useStockMetadata,
} from '@/entities/stock/model/hooks';
import {
  toOHLC,
  CandleData,
  getIntervalMs,
} from '@/widgets/stockChart/lib/chartUtils';
import { useTradeExecution } from '@/entities/tradeExecution/model/hooks';
import { useTradeExecutionSSEProvider } from '@/entities/tradeExecution/model/useTradeExecutionSSEProvider';
import { useTradeExecutionSubscription } from '@/entities/tradeExecution/model/useTradeExecutionSubscription';
import { TradeExecution } from '@/entities/tradeExecution/model/types';
import InterestStockButton from '@/entities/interestStock/ui/InterestStockButton';
import useUserStore from '@/entities/user/model/useUserStore';
import { getMarketStatus, getMarketStatusStyles } from '@/shared/lib/marketUtils';

interface RealtimeStockChartProps {
  stockCode: string;
}

const RealtimeStockChart: React.FC<RealtimeStockChartProps> = ({
  stockCode,
}) => {
  const chartRef = useRef<any>(null);
  const stock = useStockMetadata(stockCode);
  
  // 장중/장마감 상태
  const marketStatus = getMarketStatus();
  const statusStyles = getMarketStatusStyles(marketStatus);

  // 내부 상태
  const initialLoaded = useRef(false);
  const allChartData = useRef<CandleData[]>([]);
  const isLoadingMore = useRef(false);
  const lastRequestTime = useRef(0);
  // intervalRef 제거 - 체결 정보 기반 즉시 업데이트 사용

  // 실시간 봉 데이터 관리
  const currentCandleRef = useRef<{
    time: number;
    open: number;
    high: number;
    low: number;
    close: number;
    volume: number;
  } | null>(null);

  // 현재 선택된 interval 상태
  const [currentInterval, setCurrentInterval] = useState<string>('1min');
  const previousInterval = useRef<string>('');

  // 데이터 훅
  const {
    data: chartData = [],
    isLoading,
    error,
  } = useStockChartData(stockCode, currentInterval);

  // SSE 연결 관리 (구독자 수 관리)
  useTradeExecutionSSEProvider(stockCode);

  // 스토어에서 체결 정보 구독
  const { executions: tradeExecutions = [] } =
    useTradeExecutionSubscription(stockCode);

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

  // 체결 정보를 기반으로 OHLC 계산하는 함수
  const calculateOHLCFromExecutions = useCallback(
    (executions: TradeExecution[], intervalTime: number) => {
      if (!executions || executions.length === 0) return null;

      // 해당 시간대의 체결 정보만 필터링
      const intervalExecutions = executions.filter(exec => {
        const execTime = exec.baseTime;
        const isInInterval =
          execTime >= intervalTime &&
          execTime < intervalTime + getIntervalMs(currentInterval);

        console.log('체결 정보 필터링:', {
          execTime: new Date(execTime).toLocaleTimeString(),
          intervalTime: new Date(intervalTime).toLocaleTimeString(),
          intervalEnd: new Date(
            intervalTime + getIntervalMs(currentInterval),
          ).toLocaleTimeString(),
          isInInterval,
          execPrice: exec.price,
        });

        return isInInterval;
      });

      if (intervalExecutions.length === 0) return null;

      // 시간순으로 정렬
      intervalExecutions.sort((a, b) => a.baseTime - b.baseTime);

      const firstExecution = intervalExecutions[0];
      const lastExecution = intervalExecutions[intervalExecutions.length - 1];

      // OHLC 계산
      const open = firstExecution.price;
      const close = lastExecution.price;
      const high = Math.max(...intervalExecutions.map(exec => exec.price));
      const low = Math.min(...intervalExecutions.map(exec => exec.price));
      const volume = intervalExecutions.reduce(
        (sum, exec) => sum + exec.volume,
        0,
      );

      console.log('OHLC 계산 결과:', {
        intervalTime: new Date(intervalTime).toLocaleTimeString(),
        executionCount: intervalExecutions.length,
        open,
        high,
        low,
        close,
        executions: intervalExecutions.map(exec => ({
          time: new Date(exec.baseTime).toLocaleTimeString(),
          price: exec.price,
          qty: exec.volume,
        })),
      });

      return {
        time: intervalTime,
        open,
        high,
        low,
        close,
        volume,
      };
    },
    [currentInterval],
  );

  // 실시간 데이터 업데이트 함수 (체결 정보 기반)
  const updateRealtimeData = useCallback(() => {
    const chart = chartRef.current?.chart;
    if (!chart || !chart.series || !chart.series[0]) {
      return;
    }

    const series = chart.series[0];
    const data = series.options.data;

    if (!data || data.length === 0) {
      return;
    }

    // 체결 정보가 없으면 업데이트하지 않음
    if (!tradeExecutions || tradeExecutions.length === 0) {
      return;
    }

    const lastPoint = data[data.length - 1];
    const lastTime = lastPoint[0];
    const intervalMs = getIntervalMs(currentInterval);

    // 최신 체결 정보 가져오기
    const latestExecution = tradeExecutions[0];
    const execTime = latestExecution.baseTime;
    const execPrice = latestExecution.price;

    // 체결 시간을 기준으로 해당하는 인터벌 시간 계산
    const execIntervalTime = Math.floor(execTime / intervalMs) * intervalMs;

    // 해당 시간대의 모든 체결 정보 필터링
    const intervalExecutions = tradeExecutions.filter(exec => {
      const execTime = exec.baseTime;
      return (
        execTime >= execIntervalTime && execTime < execIntervalTime + intervalMs
      );
    });

    if (intervalExecutions.length === 0) {
      console.log('해당 시간대에 체결 정보가 없음');
      return;
    }

    // 시간순으로 정렬
    intervalExecutions.sort((a, b) => a.baseTime - b.baseTime);

    // OHLC 계산
    const firstExecution = intervalExecutions[0];
    const lastExecution = intervalExecutions[intervalExecutions.length - 1];
    const high = Math.max(...intervalExecutions.map(exec => exec.price));
    const low = Math.min(...intervalExecutions.map(exec => exec.price));

    console.log('체결 정보 기반 시간 비교:', {
      execTime: new Date(execTime).toLocaleTimeString(),
      lastTime: new Date(lastTime).toLocaleTimeString(),
      execIntervalTime: new Date(execIntervalTime).toLocaleTimeString(),
      intervalMs: intervalMs,
      shouldCreateNewCandle: execIntervalTime > lastTime,
      execPrice: execPrice,
      // OHLC 정보
      open: firstExecution.price,
      high: high,
      low: low,
      close: execPrice,
      executionCount: intervalExecutions.length,
    });

    if (execIntervalTime > lastTime) {
      // 새로운 분봉 생성 - 체결 정보 기반
      console.log('새로운 분봉 생성 (체결 정보 시간 기준)');

      const newPoint = [
        execIntervalTime,
        firstExecution.price, // open = 첫 번째 체결가
        high, // high = 최고 체결가
        low, // low = 최저 체결가
        execPrice, // close = 마지막 체결가
      ];

      // 새로운 봉 추가
      series.addPoint(newPoint, true, true);

      console.log('새로운 실시간 봉 추가 (체결 정보 기반):', {
        newPoint,
        lastExecution,
        executionCount: intervalExecutions.length,
        // 캔들 종가와 체결가 일치 확인
        candleClose: newPoint[4],
        execPrice: execPrice,
        isPriceMatch: newPoint[4] === execPrice,
      });

      // 차트의 최대값을 현재 시간으로 유지
      const chart = chartRef.current?.chart;
      if (chart) {
        chart.xAxis[0].setExtremes(null, Date.now(), true, false);
      }
    } else {
      // 기존 봉 업데이트 - 체결 정보 기반
      console.log('기존 봉 업데이트 (체결 정보 기반)');

      // 기존 봉의 OHLC 업데이트
      const currentHigh = Math.max(lastPoint[2], high);
      const currentLow = Math.min(lastPoint[3], low);

      const updatedPoint = [
        lastPoint[0], // time 유지
        lastPoint[1], // open 유지
        currentHigh, // high 업데이트
        currentLow, // low 업데이트
        execPrice, // close = 마지막 체결가
      ];

      // 기존 데이터 업데이트
      series.options.data[data.length - 1] = updatedPoint;
      series.setData(data, true, false, true);

      console.log('실시간 봉 업데이트 (체결 정보 기반):', {
        updatedPoint,
        lastExecution,
        previousClose: lastPoint[4],
        newClose: execPrice,
        executionCount: intervalExecutions.length,
        // 캔들 종가와 체결가 일치 확인
        candleClose: updatedPoint[4],
        execPrice: execPrice,
        isPriceMatch: updatedPoint[4] === execPrice,
      });
    }
  }, [currentInterval, tradeExecutions, chartRef]);

  // Highcharts 옵션 (기존 차트와 동일)
  const chartOptions = useMemo(() => {
    const ohlcData = toOHLC(chartData);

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
        overscroll: 500000,
        gridLineWidth: 1,
      },

      yAxis: {
        crosshair: {
          enabled: true,
          color: '#666',
          width: 1,
          dashStyle: 'dash',
          label: {
            enabled: true,
            format: '{value:,.0f}',
            style: {
              color: '#666',
              fontSize: '12px',
            },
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
  }, [chartData, stock?.data?.stockCode, currentInterval, updateRealtimeData]);

  // 초기 데이터 설정
  useEffect(() => {
    if (chartData.length > 0 && allChartData.current.length === 0) {
      allChartData.current = [...chartData];

      // 초기 가격 설정
      const lastCandle = chartData[chartData.length - 1];

      console.log('RealtimeStockChart 초기 데이터 설정:', {
        dataLength: chartData.length,
        stockCode: stock?.data?.stockCode,
        isMockData: chartData.length === 0,
        initialPrice: lastCandle?.close,
      });
    }
  }, [chartData, chartData.length, stock?.data?.stockCode]);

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

  // 체결 정보가 업데이트될 때마다 즉시 차트 업데이트
  useEffect(() => {
    if (tradeExecutions && tradeExecutions.length > 0) {
      console.log('체결 정보 업데이트로 인한 즉시 차트 업데이트:', {
        executionCount: tradeExecutions.length,
        latestExecution: tradeExecutions[0],
      });

      // 체결 정보가 변경되면 즉시 차트 업데이트
      updateRealtimeData();
    }
  }, [tradeExecutions, updateRealtimeData]);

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
          <div className={statusStyles.container}>
            <div className={statusStyles.dot}></div>
            {marketStatus}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <InterestStockButton stockCode={stockCode} />
        </div>
      </div>

      {/* 커스텀 타임프레임 선택 버튼 */}
      <div className="flex items-center gap-2 border-b border-gray-100 px-4 py-2">
        {[
          { key: '1min', label: '1분' },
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
