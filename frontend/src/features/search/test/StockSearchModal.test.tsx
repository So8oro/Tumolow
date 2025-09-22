import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import StockSearchModal from '../ui/StockSearchModal';

// Mock the realtime chart hook
jest.mock('@/features/realtimechart/api/realtimechart', () => ({
  useRealtimeChart: jest.fn(() => ({
    data: {
      Out: [
        {
          stockCode: '005930',
          price: 70000,
          changeRate: 2.5,
          change: 1700,
        },
      ],
    },
  })),
}));

// Mock the search utils
jest.mock('../lib/searchUtils', () => ({
  searchStocks: jest.fn(() => []),
  getRecommendedStocks: jest.fn(() => [
    {
      stockCode: '005930',
      companyName: '삼성전자',
      price: 70000,
      changeRate: 2.5,
      change: 1700,
    },
  ]),
  formatPrice: jest.fn((price) => `${price.toLocaleString()}원`),
  formatChangeRate: jest.fn((rate) => `${rate >= 0 ? '+' : ''}${rate.toFixed(2)}%`),
  getChangeRateColorClass: jest.fn((rate) => rate >= 0 ? 'text-red-500' : 'text-blue-500'),
}));

const createWrapper = () => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
    },
  });
  return ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>{children}</BrowserRouter>
    </QueryClientProvider>
  );
};

describe('StockSearchModal', () => {
  const mockOnClose = jest.fn();

  beforeEach(() => {
    mockOnClose.mockClear();
  });

  it('모달이 열릴 때 검색 입력 필드가 렌더링되어야 한다', () => {
    render(
      <StockSearchModal isOpen={true} onClose={mockOnClose} />,
      { wrapper: createWrapper() }
    );
    
    const input = screen.getByPlaceholderText('종목명 또는 종목코드로 검색하세요');
    expect(input).toBeInTheDocument();
  });

  it('모달이 닫혀있을 때는 렌더링되지 않아야 한다', () => {
    render(
      <StockSearchModal isOpen={false} onClose={mockOnClose} />,
      { wrapper: createWrapper() }
    );
    
    const input = screen.queryByPlaceholderText('종목명 또는 종목코드로 검색하세요');
    expect(input).not.toBeInTheDocument();
  });

  it('추천 검색어가 표시되어야 한다', () => {
    render(
      <StockSearchModal isOpen={true} onClose={mockOnClose} />,
      { wrapper: createWrapper() }
    );
    
    expect(screen.getByText('추천 검색어')).toBeInTheDocument();
  });

  it('사용자가 입력할 수 있어야 한다', async () => {
    const user = userEvent.setup();
    render(
      <StockSearchModal isOpen={true} onClose={mockOnClose} />,
      { wrapper: createWrapper() }
    );
    
    const input = screen.getByPlaceholderText('종목명 또는 종목코드로 검색하세요');
    await user.type(input, '삼성');
    
    expect(input).toHaveValue('삼성');
  });

  it('ESC 키로 모달을 닫을 수 있어야 한다', async () => {
    const user = userEvent.setup();
    render(
      <StockSearchModal isOpen={true} onClose={mockOnClose} />,
      { wrapper: createWrapper() }
    );
    
    await user.keyboard('{Escape}');
    
    expect(mockOnClose).toHaveBeenCalled();
  });
});
