import { render, screen } from '@testing-library/react';
import MemoryRouterWrapped from '@/app/routes/MemoryRouterWrapped';
import StockDetailPage from '@/pages/stockDetailPage/page/index';
import StockChartSkeleton from '@/widgets/stockChart/ui/Skeleton';
import { Suspense } from 'react';

describe('StockDetailPage', () => {
  test('StockDetailPage가 렌더링 된다', () => {
    render(
      <MemoryRouterWrapped
        component={
          <Suspense fallback={<StockChartSkeleton />}>
            <StockDetailPage />
          </Suspense>
        }
      />,
    );
    expect(
      screen.getByRole('main', { name: '주식 상세 페이지' }),
    ).toBeInTheDocument();
  });
});
