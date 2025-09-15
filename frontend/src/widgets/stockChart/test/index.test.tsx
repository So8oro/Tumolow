import chartData from '@mocks/A005930_candles_converted.json';
jest.mock('@/entities/stock/model/hooks', () => ({
  useStockInitialCandle: jest.fn().mockReturnValue({
    data: {
      Out: chartData as any,
    },
  }),
}));

import { render, screen } from '@testing-library/react';
import MemoryRouterWrapped from '@/app/routes/MemoryRouterWrapped';
import StockChart from '@/widgets/stockChart/ui';
import { Suspense } from 'react';
import StockChartSkeleton from '@/widgets/stockChart/ui/Skeleton';

describe('StockChart', () => {
  test('StockChart가 렌더링 된다', () => {
    render(
      <MemoryRouterWrapped
        component={
          <Suspense fallback={<StockChartSkeleton />}>
            <StockChart stockCode="A005930" />
          </Suspense>
        }
      />,
    );
    expect(screen.getByLabelText('주식 차트')).toBeInTheDocument();
  });
});
