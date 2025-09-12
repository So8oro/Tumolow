import { render, screen } from '@testing-library/react';
import MemoryRouterWrapped from '@/app/routes/MemoryRouterWrapped';
import StockChart from '@/widgets/stockChart/ui';

describe('StockChart', () => {
  test('StockChart가 렌더링 된다', () => {
    render(<MemoryRouterWrapped component={<StockChart stockCode="1" />} />);
    expect(screen.getByLabelText('주식 차트')).toBeInTheDocument();
  });
});
