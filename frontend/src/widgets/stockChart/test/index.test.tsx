import chartData from '@mocks/A005930_candles_converted.json';
jest.mock('@/entities/stock/model/hooks', () => ({
  useStockMetadata: jest.fn().mockReturnValue({
    data: {
      stockCode: 'A005930',
      price: 101450,
      change: 13550,
      changeRate: 15.4,
      standard: 87900,
    },
  }),
  useStockInitialCandle: jest.fn().mockReturnValue({
    data: {
      Out: chartData as any,
    },
  }),
  useStockCandle: jest.fn().mockReturnValue({}),
  useStockChartData: jest.fn().mockReturnValue({
    data: chartData as any,
    handleRangeChange: jest.fn(),
    isLoading: false,
  }),
}));

import { render, screen } from '@testing-library/react';
import MemoryRouterWrapped from '@/app/routes/MemoryRouterWrapped';
import HighchartsStockChart from '@/widgets/stockChart/ui/HighchartsStockChart';
import { Suspense } from 'react';
import StockChartSkeleton from '@/widgets/stockChart/ui/Skeleton';

describe('StockChart', () => {
  test('StockChart가 렌더링 된다', () => {
    render(
      <MemoryRouterWrapped
        component={
          <Suspense fallback={<StockChartSkeleton />}>
            <HighchartsStockChart stockCode="A005930" />
          </Suspense>
        }
      />,
    );

    // 차트 제목이 렌더링되는지 확인
    expect(screen.getByText('차트')).toBeInTheDocument();

    // 타임프레임 버튼들이 렌더링되는지 확인
    expect(screen.getByText('1분')).toBeInTheDocument();
    expect(screen.getByText('1일')).toBeInTheDocument();

    // 관심 버튼이 렌더링되는지 확인
    expect(screen.getByText('관심')).toBeInTheDocument();
  });
});
