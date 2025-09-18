import React from 'react';
import Highcharts from 'highcharts/highstock';
import HighchartsReact from 'highcharts-react-official';
import { ChartHeader } from './ChartHeader';
import { TimeframeSelector, TimeframeOption } from './TimeframeSelector';
import StockChartSkeleton from './Skeleton';

export interface StockChartViewProps {
  // 상태
  isLoading: boolean;
  error: Error | null;
  chartOptions: any;

  // 타임프레임 관련
  timeframeOptions: TimeframeOption[];
  selectedInterval: string;
  onIntervalChange: (interval: string) => void;

  // 이벤트 핸들러
  onFavoriteClick?: () => void;

  // 차트 참조
  chartRef?: React.RefObject<any>;

  // 스타일
  className?: string;
}

/**
 * 차트 뷰 컴포넌트 (UI만 담당)
 */
export const StockChartView: React.FC<StockChartViewProps> = ({
  isLoading,
  error,
  chartOptions,
  timeframeOptions,
  selectedInterval,
  onIntervalChange,
  onFavoriteClick,
  chartRef,
  className = '',
}) => {
  // 로딩 상태
  if (isLoading) {
    return <StockChartSkeleton />;
  }

  // 에러 상태
  if (error) {
    return (
      <div
        className={`flex h-full flex-col items-center justify-center rounded-xl bg-white shadow-sm ring-1 ring-gray-200 ${className}`}
      >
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
    <div
      className={`flex h-full flex-col overflow-hidden rounded-xl bg-white shadow-sm ring-1 ring-gray-200 ${className}`}
    >
      <ChartHeader title="차트" onFavoriteClick={onFavoriteClick} />

      <TimeframeSelector
        options={timeframeOptions}
        selectedInterval={selectedInterval}
        onIntervalChange={onIntervalChange}
      />

      <div className="flex-1" style={{ minHeight: '400px' }}>
        <HighchartsReact
          ref={chartRef}
          highcharts={Highcharts}
          constructorType="stockChart"
          options={chartOptions}
          oneToOne
          allowChartUpdate={false}
          aria-label="주식 차트"
        />
      </div>
    </div>
  );
};
