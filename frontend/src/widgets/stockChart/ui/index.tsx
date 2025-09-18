import Highcharts from 'highcharts/highstock';
import HighchartsReact from 'highcharts-react-official';
import { useRef, useState, useEffect, useMemo } from 'react';
import {
  useStockChartData,
  useStockMetadata,
} from '@/entities/stock/model/hooks';
import { getStockInitialCandleResponse } from '@/entities/stock/model/response';
import { Maximize2 } from 'lucide-react';
import { Heart } from 'lucide-react';

interface StockChartProps {
  stockCode: string;
}

function StockChart({ stockCode }: StockChartProps) {
  const chartRef = useRef<HighchartsReact.RefObject>(null);
  const stock = useStockMetadata(stockCode);
  const [timeframe, setTimeframe] = useState('1분');
  const [showMinuteOptions, setShowMinuteOptions] = useState(false);

  // 시간 단위별 interval 매핑
  const getIntervalFromTimeframe = (tf: string) => {
    switch (tf) {
      case '1분':
        return '1min';
      case '5분':
        return '5min';
      case '15분':
        return '15min';
      case '30분':
        return '30min';
      case '60분':
        return '60min';
      case '일':
        return 'day';
      case '주':
        return 'week';
      case '월':
        return 'month';
      case '년':
        return 'year';
      default:
        return '1min';
    }
  };

  // interval을 메모이제이션하여 불필요한 리렌더링 방지
  const interval = useMemo(
    () => getIntervalFromTimeframe(timeframe),
    [timeframe],
  );

  // 새로운 차트 데이터 훅 사용
  const { data: chartData, handleRangeChange, isLoading } = useStockChartData(stockCode, interval);

  // 데이터 처리 - 메모이제이션으로 불필요한 재계산 방지
  const { ohlc, volume } = useMemo(() => {
    const out = chartData || [];
    return {
      ohlc: out
        .map((item: any) => [
          Number(item.baseTime),
          Number(item.open),
          Number(item.high),
          Number(item.low),
          Number(item.close),
        ])
        .filter(row => row.every(Number.isFinite))
        .sort((a, b) => a[0] - b[0]),
      volume: out
        .map((item: any) => [Number(item.baseTime), Number(item.volume)])
        .filter(row => row.every(Number.isFinite))
        .sort((a, b) => a[0] - b[0]),
    };
  }, [chartData]);

  const chartConfig = {
    dataGrouping: { enabled: false },
  };

  const chartOptions = useMemo(
    () => ({
      chart: {
        backgroundColor: 'transparent',
        style: { fontFamily: 'inherit' },
        height: 400,
      },
      rangeSelector: { enabled: false },
      navigator: { enabled: false },
      scrollbar: { enabled: false },
      credits: { enabled: false },
      title: { text: null },
      xAxis: {
        type: 'datetime',
        lineColor: '#e5e7eb',
        tickColor: '#e5e7eb',
        labels: { style: { color: '#6b7280' } },
        gridLineColor: '#f3f4f6',
        events: {
          afterSetExtremes: async function (e: any) {
            console.log('차트 범위 변경:', e);
            await handleRangeChange(e);
          },
        },
      },
      yAxis: [
        {
          labels: { align: 'right', x: -3, style: { color: '#6b7280' } },
          title: { text: null },
          height: '70%',
          lineWidth: 1,
          lineColor: '#e5e7eb',
          gridLineColor: '#f3f4f6',
        },
        {
          labels: { align: 'right', x: -3, style: { color: '#6b7280' } },
          title: { text: null },
          top: '75%',
          height: '25%',
          offset: 0,
          lineWidth: 1,
          lineColor: '#e5e7eb',
          gridLineColor: '#f3f4f6',
        },
      ],
      tooltip: {
        backgroundColor: '#ffffff',
        borderColor: '#e5e7eb',
        style: { color: '#111827' },
        split: true,
      },
      plotOptions: {
        series: {
          ...chartConfig,
        },
        candlestick: {
          upColor: '#ef4444',
          color: '#3b82f6',
          upLineColor: '#ef4444',
          lineColor: '#3b82f6',
        },
        column: { color: '#6b7280' },
      },
      series: [
        {
          type: 'candlestick',
          name: stock?.data?.stockCode,
          data: ohlc,
          yAxis: 0,
          ...chartConfig,
        },
        {
          type: 'column',
          name: '거래량',
          data: volume,
          yAxis: 1,
          ...chartConfig,
        },
      ],
    }),
    [ohlc, volume, stock?.data?.stockCode],
  );

  const timeframes = ['1분', '일', '주', '월', '년'];
  const minuteOptions = ['1분', '5분', '15분', '30분', '60분'];

  // timeframe이 변경될 때마다 차트 업데이트
  useEffect(() => {
    if (chartRef.current) {
      const chart = chartRef.current.chart;
      if (chart) {
        chart.redraw();
      }
    }
  }, [timeframe]);

  // 외부 클릭 시 분봉 옵션 드롭다운 닫기
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (!target.closest('.minute-dropdown')) {
        setShowMinuteOptions(false);
      }
    };

    if (showMinuteOptions) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showMinuteOptions]);

  // 분봉 옵션 선택 핸들러
  const handleTimeframeClick = (tf: string) => {
    if (tf === '1분') {
      setShowMinuteOptions(!showMinuteOptions);
    } else {
      setTimeframe(tf);
      setShowMinuteOptions(false);
    }
  };

  // 분봉 옵션 선택 핸들러
  const handleMinuteOptionClick = (option: string) => {
    setTimeframe(option);
    setShowMinuteOptions(false);
  };

  return (
    <div
      className="bg-background overflow-hidden rounded-lg"
      aria-label="주식 차트"
    >
      <div className="flex items-center gap-2">
        <button className="text-muted-foreground flex items-center gap-1 px-2 py-1 text-sm">
          <Maximize2 className="mr-1 inline h-4 w-4" />
          차트 크게 보기
        </button>
        <button className="text-muted-foreground flex items-center gap-1 px-2 py-1 text-sm">
          <Heart className="mr-1 inline h-4 w-4" />
          관심 종목
        </button>
      </div>
      <div className="mb-4 flex items-center justify-between">
        <div className="flex gap-2">
          {timeframes.map(tf => (
            <div key={tf} className="minute-dropdown relative">
              <button
                className={`rounded px-3 py-1 text-sm ${
                  timeframe === tf ||
                  (tf === '1분' && minuteOptions.includes(timeframe))
                    ? 'bg-muted text-foreground'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
                onClick={() => handleTimeframeClick(tf)}
              >
                {tf}
              </button>
              {tf === '1분' && showMinuteOptions && (
                <div className="absolute top-full left-0 z-10 mt-1 rounded border border-gray-200 bg-white shadow-lg">
                  {minuteOptions.map(option => (
                    <button
                      key={option}
                      className={`block w-full px-3 py-1 text-left text-sm hover:bg-gray-100 ${
                        timeframe === option
                          ? 'bg-muted text-foreground'
                          : 'text-muted-foreground'
                      }`}
                      onClick={() => handleMinuteOptionClick(option)}
                    >
                      {option}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
      <HighchartsReact
        highcharts={Highcharts}
        constructorType={'stockChart'}
        options={chartOptions as any}
        ref={chartRef}
      />
    </div>
  );
}

export default StockChart;
