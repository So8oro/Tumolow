import { render, screen } from '@testing-library/react';
import StockMetadata from '@/widgets/stockMetadata/ui';

describe('StockMetadata', () => {
  test('StockMetadata가 렌더링 된다', () => {
    render(<StockMetadata stockCode="1" />);
    expect(screen.getByLabelText('주식 메타데이터')).toBeInTheDocument();
  });
});
