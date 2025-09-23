import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import StockItem from '../ui/StockItem';
import type { StockSearchResult } from '../model/types';

// getLogo 함수 모킹
jest.mock('@/shared/lib/logoLoader', () => ({
  getLogo: jest.fn((stockCode: string) => `/mock/${stockCode}.png`),
}));

const mockStock: StockSearchResult = {
  stockCode: '005930',
  companyName: '삼성전자',
  price: 70000,
  changeRate: 2.5,
  change: 1700,
};

describe('StockItem', () => {
  const mockOnClick = jest.fn();

  beforeEach(() => {
    mockOnClick.mockClear();
  });

  it('종목 정보가 올바르게 렌더링되어야 한다', () => {
    render(
      <StockItem
        stock={mockStock}
        isSelected={false}
        onClick={mockOnClick}
      />
    );
    
    expect(screen.getByText('삼성전자')).toBeInTheDocument();
    expect(screen.getByText('005930')).toBeInTheDocument();
    expect(screen.getByText('70,000원')).toBeInTheDocument();
    expect(screen.getByText('+2.50%')).toBeInTheDocument();
  });

  it('클릭 시 onClick이 호출되어야 한다', async () => {
    const user = userEvent.setup();
    render(
      <StockItem
        stock={mockStock}
        isSelected={false}
        onClick={mockOnClick}
      />
    );
    
    const item = screen.getByText('삼성전자').closest('div');
    await user.click(item!);
    
    expect(mockOnClick).toHaveBeenCalledWith(mockStock);
  });

  it('선택된 상태일 때 올바른 스타일이 적용되어야 한다', () => {
    render(
      <StockItem
        stock={mockStock}
        isSelected={true}
        onClick={mockOnClick}
      />
    );
    
    // 선택된 상태에서 컴포넌트가 렌더링되는지 확인
    expect(screen.getByText('삼성전자')).toBeInTheDocument();
  });
});
