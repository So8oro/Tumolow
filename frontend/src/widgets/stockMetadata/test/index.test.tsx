import { render, screen } from '@testing-library/react';
import StockMetadata from '@/widgets/stockMetadata/ui';
import MemoryRouterWrapped from '@/app/routes/MemoryRouterWrapped';
import StockMetadataSkeleton from '@/widgets/stockMetadata/ui/Skeleton';

describe('StockMetadata', () => {
  beforeEach(() => {
    render(<MemoryRouterWrapped component={<StockMetadata stockCode="1" />} />);
  });

  test('StockMetadata가 렌더링 된다', () => {
    expect(screen.getByLabelText('주식 메타데이터')).toBeInTheDocument();
  });
});
