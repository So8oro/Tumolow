import React from 'react';
import Highcharts from 'highcharts/highstock';
import HighchartsReact from 'highcharts-react-official';
import { Heart } from 'lucide-react';
import StockChartSkeleton from './Skeleton';
import { useStockChart } from '../lib/useStockChart';

interface HighchartsStockChartProps {
  stockCode: string;
}

const HighchartsStockChart: React.FC<HighchartsStockChartProps> = ({
  stockCode,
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
          <h3 className="text-[15px] font-semibold text-gray-900">차트</h3>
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
          { key: '1min', label: '1m' },
          { key: '5min', label: '5m' },
          { key: '15min', label: '15m' },
          { key: '30min', label: '30m' },
          { key: '60min', label: '60m' },
          { key: 'day', label: '1일' },
          { key: 'week', label: '1주' },
          { key: 'month', label: '1달' },
        ].map(({ key, label }) => (
          <button
            key={key}
            onClick={() => {
              console.log('버튼 클릭:', { key, label, currentInterval });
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
          aria-label="주식 차트"
        />
      </div>
    </div>
  );
};

export default HighchartsStockChart;
