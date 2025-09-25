import React from 'react';
import Highcharts from 'highcharts/highstock';
import HighchartsReact from 'highcharts-react-official';
import StockChartSkeleton from './Skeleton';
import { ChartHeader } from './ChartHeader';
import { TimeframeSelector } from './TimeframeSelector';
import { ChartError } from './ChartError';
import { useStockChart } from '@/widgets/stockChart/lib/useStockChart';
import {
  TIMEFRAME_OPTIONS,
  CHART_CONSTANTS,
} from '@/widgets/stockChart/lib/constants';

interface HighchartsStockChartProps {
  stockCode: string;
  className?: string;
}

const HighchartsStockChart: React.FC<HighchartsStockChartProps> = ({
  stockCode,
  className = '',
}) => {
  const {
    chartData,
    isLoading,
    error,
    currentInterval,
    setCurrentInterval,
    chartOptions,
    chartRef,
    stockMetadata,
  } = useStockChart({
    stockCode,
    onDataLoad: data => {
      console.log('차트 데이터 로드 완료:', { count: data.length });
    },
    onError: error => {
      console.error('차트 데이터 로드 오류:', error);
    },
  });

  // 로딩 상태일 때 스켈레톤 표시
  if (isLoading) {
    return <StockChartSkeleton />;
  }

  // 에러 상태일 때 에러 메시지 표시
  if (error) {
    return <ChartError error={error} className={className} />;
  }

  return (
    <div
      className={`relative flex h-full flex-col overflow-hidden rounded-xl border border-gray-300 bg-white shadow-sm ${className}`}
    >
      <ChartHeader
        title={CHART_CONSTANTS.DEFAULT_TITLE}
        stockCode={stockCode}
      />

      <TimeframeSelector
        options={TIMEFRAME_OPTIONS}
        selectedInterval={currentInterval}
        onIntervalChange={setCurrentInterval}
      />

      <div className="relative flex-1">
        <HighchartsReact
          ref={chartRef}
          highcharts={Highcharts}
          constructorType="stockChart"
          options={chartOptions as any}
          oneToOne
          allowChartUpdate={false}
          aria-label="주식 차트"
        />
      </div>
    </div>
  );
};

export default HighchartsStockChart;
