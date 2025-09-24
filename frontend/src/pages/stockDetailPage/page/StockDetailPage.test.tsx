import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import StockDetailPage from './index';
import { useParams } from 'react-router-dom';

// Mock useParams
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useParams: jest.fn(),
}));

const mockUseParams = useParams as jest.MockedFunction<typeof useParams>;

// Mock useStockMetadata
const mockUseStockMetadata = require('@/entities/stock/model/hooks')
  .useStockMetadata as jest.MockedFunction<any>;

// Mock API 함수들
jest.mock('@/entities/stock/model/requests', () => ({
  getStockMetadata: jest.fn(),
}));

// Mock useStockMetadata hook
jest.mock('@/entities/stock/model/hooks', () => ({
  useStockMetadata: jest.fn(),
  useStockChartData: jest.fn().mockReturnValue({
    data: [],
    isLoading: false,
    error: null,
  }),
  useStockInitialCandle: jest.fn(),
  useStockCandle: jest.fn(),
}));

jest.mock('@/entities/tradeExecution/model/hooks', () => ({
  useTradeExecution: jest.fn().mockReturnValue({
    data: [],
    isLoading: false,
    error: null,
  }),
}));

// Mock 컴포넌트들
jest.mock('@/widgets/stockChart/ui/HighchartsStockChart', () => {
  return function MockStockChart({ stockCode }: { stockCode: string }) {
    return <div data-testid="stock-chart">StockChart for {stockCode}</div>;
  };
});

jest.mock('@/widgets/stockChart/ui/RealtimeStockChart', () => {
  return function MockRealtimeStockChart({ stockCode }: { stockCode: string }) {
    return (
      <div data-testid="realtime-stock-chart">
        RealtimeStockChart for {stockCode}
      </div>
    );
  };
});

jest.mock('@/widgets/stockMetadata/ui', () => {
  return function MockStockMetadata({ stockCode }: { stockCode: string }) {
    return (
      <div data-testid="stock-metadata">StockMetadata for {stockCode}</div>
    );
  };
});

jest.mock('@/widgets/stockMetadata/ui/Skeleton', () => {
  return function MockStockMetadataSkeleton() {
    return <div data-testid="stock-metadata-skeleton">Loading metadata...</div>;
  };
});

jest.mock('@/widgets/stockChart/ui/Skeleton', () => {
  return function MockStockChartSkeleton() {
    return <div data-testid="stock-chart-skeleton">Loading chart...</div>;
  };
});

jest.mock('@/widgets/orderBook', () => {
  return function MockOrderBookWidget({ stockCode }: { stockCode: string }) {
    return (
      <div data-testid="orderbook-widget">OrderBookWidget for {stockCode}</div>
    );
  };
});

// Mock Layout 컴포넌트들
jest.mock('../ui/StockDetailLayout', () => {
  return function MockStockDetailLayout({
    children,
  }: {
    children: React.ReactNode;
  }) {
    return <div data-testid="stock-detail-layout">{children}</div>;
  };
});

jest.mock('../ui/StockDetailHeader', () => {
  return function MockStockDetailHeader({
    children,
  }: {
    children: React.ReactNode;
  }) {
    return <div data-testid="stock-detail-header">{children}</div>;
  };
});

jest.mock('../ui/StockDetailContent', () => {
  return function MockStockDetailContent({
    children,
  }: {
    children: React.ReactNode;
  }) {
    return <div data-testid="stock-detail-content">{children}</div>;
  };
});

jest.mock('../ui/StockDetailSection', () => {
  return function MockStockDetailSection({
    children,
    width,
    padding,
    testId,
  }: {
    children: React.ReactNode;
    width?: string;
    padding?: boolean;
    testId?: string;
  }) {
    return (
      <div
        data-testid={testId || `stock-detail-section-${width}`}
        data-padding={padding}
      >
        {children}
      </div>
    );
  };
});

// 테스트용 래퍼 컴포넌트
const TestWrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
    },
  });

  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>{children}</BrowserRouter>
    </QueryClientProvider>
  );
};

describe('StockDetailPage 컴포넌트', () => {
  beforeEach(() => {
    jest.clearAllMocks();

    // Mock API 응답 설정
    const { getStockMetadata } = require('@/entities/stock/model/requests');
    getStockMetadata.mockResolvedValue({
      stockCode: '005930',
      stockName: '삼성전자',
      price: 80000,
    });

    // Mock useStockMetadata hook - 로딩 완료 상태로 설정
    mockUseStockMetadata.mockReturnValue({
      data: {
        stockCode: '005930',
        stockName: '삼성전자',
        price: 80000,
      },
      isLoading: false,
      error: null,
    });
  });

  describe('렌더링 테스트', () => {
    it('기본 페이지가 올바르게 렌더링된다', async () => {
      mockUseParams.mockReturnValue({ stockCode: '005930' });

      render(
        <TestWrapper>
          <StockDetailPage />
        </TestWrapper>,
      );

      // 데이터가 로드될 때까지 기다림
      await waitFor(() => {
        expect(screen.getByTestId('stock-detail-layout')).toBeInTheDocument();
      });

      expect(screen.getByTestId('stock-detail-header')).toBeInTheDocument();
      expect(screen.getByTestId('stock-detail-content')).toBeInTheDocument();
    });

    it('URL 파라미터에서 stockCode를 가져온다', () => {
      mockUseParams.mockReturnValue({ stockCode: '005930' });

      render(
        <TestWrapper>
          <StockDetailPage />
        </TestWrapper>,
      );

      expect(mockUseParams).toHaveBeenCalled();
    });

    it('다른 stockCode로 렌더링할 수 있다', () => {
      mockUseParams.mockReturnValue({ stockCode: '000080' });

      // 다른 stockCode에 대한 mock 데이터 설정
      mockUseStockMetadata.mockReturnValue({
        data: {
          stockCode: '000080',
          stockName: '하이트진로',
          price: 50000,
        },
        isLoading: false,
        error: null,
      });

      render(
        <TestWrapper>
          <StockDetailPage />
        </TestWrapper>,
      );

      expect(screen.getByText('StockMetadata for 000080')).toBeInTheDocument();
      expect(
        screen.getByText('RealtimeStockChart for 000080'),
      ).toBeInTheDocument();
      expect(
        screen.getByText('OrderBookWidget for 000080'),
      ).toBeInTheDocument();
    });
  });

  describe('레이아웃 구조 테스트', () => {
    beforeEach(() => {
      mockUseParams.mockReturnValue({ stockCode: '005930' });

      // 로딩 완료 상태로 설정
      mockUseStockMetadata.mockReturnValue({
        data: {
          stockCode: '005930',
          stockName: '삼성전자',
          price: 80000,
        },
        isLoading: false,
        error: null,
      });
    });

    it('StockDetailLayout이 최상위에 위치한다', () => {
      render(
        <TestWrapper>
          <StockDetailPage />
        </TestWrapper>,
      );

      const layout = screen.getByTestId('stock-detail-layout');
      expect(layout).toBeInTheDocument();
    });

    it('StockDetailHeader가 올바른 위치에 있다', () => {
      render(
        <TestWrapper>
          <StockDetailPage />
        </TestWrapper>,
      );

      const header = screen.getByTestId('stock-detail-header');
      expect(header).toBeInTheDocument();
    });

    it('StockDetailContent가 올바른 위치에 있다', () => {
      render(
        <TestWrapper>
          <StockDetailPage />
        </TestWrapper>,
      );

      const content = screen.getByTestId('stock-detail-content');
      expect(content).toBeInTheDocument();
    });

    it('차트 섹션이 올바르게 렌더링된다', () => {
      render(
        <TestWrapper>
          <StockDetailPage />
        </TestWrapper>,
      );

      // 차트가 포함된 div를 찾기
      const chartContainer = screen
        .getByTestId('realtime-stock-chart')
        .closest('.flex-1');
      expect(chartContainer).toBeInTheDocument();
    });

    it('호가창 섹션이 quarter width로 설정된다', () => {
      render(
        <TestWrapper>
          <StockDetailPage />
        </TestWrapper>,
      );

      const orderbookSection = screen.getByTestId(
        'stock-detail-section-quarter',
      );
      expect(orderbookSection).toBeInTheDocument();
      expect(orderbookSection).toHaveAttribute('data-padding', 'false');
    });

    it('주문 섹션이 quarter width로 설정된다', () => {
      render(
        <TestWrapper>
          <StockDetailPage />
        </TestWrapper>,
      );

      const orderSection = screen.getByTestId('stock-detail-section-order');
      expect(orderSection).toBeInTheDocument();
      expect(orderSection).toHaveAttribute('data-padding', 'true');
    });
  });

  describe('컴포넌트 렌더링 테스트', () => {
    beforeEach(() => {
      mockUseParams.mockReturnValue({ stockCode: '005930' });

      // 로딩 완료 상태로 설정
      mockUseStockMetadata.mockReturnValue({
        data: {
          stockCode: '005930',
          stockName: '삼성전자',
          price: 80000,
        },
        isLoading: false,
        error: null,
      });
    });

    it('StockMetadata가 렌더링된다', () => {
      render(
        <TestWrapper>
          <StockDetailPage />
        </TestWrapper>,
      );

      expect(screen.getByTestId('stock-metadata')).toBeInTheDocument();
      expect(screen.getByText('StockMetadata for 005930')).toBeInTheDocument();
    });

    it('StockChart가 렌더링된다', () => {
      render(
        <TestWrapper>
          <StockDetailPage />
        </TestWrapper>,
      );

      expect(screen.getByTestId('realtime-stock-chart')).toBeInTheDocument();
      expect(
        screen.getByText('RealtimeStockChart for 005930'),
      ).toBeInTheDocument();
    });

    it('OrderBookWidget이 렌더링된다', () => {
      render(
        <TestWrapper>
          <StockDetailPage />
        </TestWrapper>,
      );

      expect(screen.getByTestId('orderbook-widget')).toBeInTheDocument();
      expect(
        screen.getByText('OrderBookWidget for 005930'),
      ).toBeInTheDocument();
    });
  });

  describe('Suspense 테스트', () => {
    beforeEach(() => {
      mockUseParams.mockReturnValue({ stockCode: '005930' });

      // 로딩 완료 상태로 설정
      mockUseStockMetadata.mockReturnValue({
        data: {
          stockCode: '005930',
          stockName: '삼성전자',
          price: 80000,
        },
        isLoading: false,
        error: null,
      });
    });

    it('StockMetadata에 Suspense가 적용된다', () => {
      render(
        <TestWrapper>
          <StockDetailPage />
        </TestWrapper>,
      );

      // Suspense는 내부적으로 처리되므로 직접 테스트하기 어렵지만,
      // 컴포넌트가 정상적으로 렌더링되는지 확인
      expect(screen.getByTestId('stock-metadata')).toBeInTheDocument();
    });

    it('StockChart에 Suspense가 적용된다', () => {
      render(
        <TestWrapper>
          <StockDetailPage />
        </TestWrapper>,
      );

      // Suspense는 내부적으로 처리되므로 직접 테스트하기 어렵지만,
      // 컴포넌트가 정상적으로 렌더링되는지 확인
      expect(screen.getByTestId('realtime-stock-chart')).toBeInTheDocument();
    });
  });

  describe('에러 처리 테스트', () => {
    it('stockCode가 없을 때도 렌더링된다', () => {
      mockUseParams.mockReturnValue({});

      render(
        <TestWrapper>
          <StockDetailPage />
        </TestWrapper>,
      );

      expect(screen.getByTestId('stock-detail-layout')).toBeInTheDocument();
    });

    it('stockCode가 undefined일 때도 렌더링된다', () => {
      mockUseParams.mockReturnValue({ stockCode: undefined });

      render(
        <TestWrapper>
          <StockDetailPage />
        </TestWrapper>,
      );

      expect(screen.getByTestId('stock-detail-layout')).toBeInTheDocument();
    });
  });
});
