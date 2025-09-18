import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { StockTable } from '../ui/StockTable';
import type { StockDetail } from '@/widgets/realtimechart/model/realtimechartTypes';

const mockStocks: StockDetail[] = [
  {
    stockCode: '005930',
    name: '삼성전자',
    price: 80400,
    high: 81000,
    low: 79800,
    open: 80000,
    standard: 79000,
    change: 1400,
    changeRate: 1.77,
    volume: 11075000,
    amount: 890430000000,
  },
];

const defaultProps = {
  stocks: mockStocks,
  selectedTab: '거래대금',
  onStockClick: jest.fn(),
  onFavoriteClick: jest.fn(),
};

describe('StockTable', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('StockTable이 렌더링된다', () => {
    render(
      <MemoryRouter>
        <StockTable {...defaultProps} />
      </MemoryRouter>
    );
    
    expect(screen.getByLabelText('주식 데이터')).toBeInTheDocument();
    expect(screen.getByText('삼성전자')).toBeInTheDocument();
  });

  test('종목 클릭 시 onStockClick이 호출된다', () => {
    render(
      <MemoryRouter>
        <StockTable {...defaultProps} />
      </MemoryRouter>
    );
    
    const stockRow = screen.getByText('삼성전자').closest('tr');
    fireEvent.click(stockRow!);
    
    expect(defaultProps.onStockClick).toHaveBeenCalledWith(mockStocks[0]);
  });

  test('즐겨찾기 버튼 클릭 시 onFavoriteClick이 호출된다', () => {
    render(
      <MemoryRouter>
        <StockTable {...defaultProps} />
      </MemoryRouter>
    );
    
    const favoriteButton = screen.getByRole('button');
    fireEvent.click(favoriteButton);
    
    expect(defaultProps.onFavoriteClick).toHaveBeenCalledWith(mockStocks[0]);
  });

  test('거래대금 탭에서 거래대금 컬럼이 표시된다', () => {
    render(
      <MemoryRouter>
        <StockTable {...defaultProps} selectedTab="거래대금" />
      </MemoryRouter>
    );
    
    expect(screen.getByText('거래대금 많은 순')).toBeInTheDocument();
  });

  test('거래량 탭에서 거래량 컬럼이 표시된다', () => {
    render(
      <MemoryRouter>
        <StockTable {...defaultProps} selectedTab="거래량" />
      </MemoryRouter>
    );
    
    expect(screen.getByText('거래량 많은 순')).toBeInTheDocument();
  });
});

