import { render, screen, waitFor } from '@testing-library/react';
import StockMetadata from '@/widgets/stockMetadata/ui';
import MemoryRouterWrapped from '@/app/routes/MemoryRouterWrapped';
import StockMetadataSkeleton from '@/widgets/stockMetadata/ui/Skeleton';
import { Suspense } from 'react';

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
}));

describe('StockMetadata', () => {
  beforeEach(() => {
    render(
      <MemoryRouterWrapped
        component={
          <Suspense fallback={<StockMetadataSkeleton />}>
            <StockMetadata stockCode="A005930" />
          </Suspense>
        }
      />,
    );
  });

  test('StockMetadata가 렌더링 된다', async () => {
    // MSW 모킹된 데이터가 로드될 때까지 기다림
    expect(screen.getByLabelText('주식 메타데이터')).toBeInTheDocument();
  });
});
