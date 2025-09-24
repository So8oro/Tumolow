import chartData from '@mocks/A005930_candles_converted.json';
import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import MemoryRouterWrapped from '@/app/routes/MemoryRouterWrapped';
import HighchartsStockChart from '@/widgets/stockChart/ui/HighchartsStockChart';
import { Suspense } from 'react';
import StockChartSkeleton from '@/widgets/stockChart/ui/Skeleton';

// useUserStore 모킹
jest.mock('@/entities/user/model/useUserStore', () => ({
  __esModule: true,
  default: jest.fn(),
}));

// useInterestStock 모킹
jest.mock('@/entities/interestStock/model/hooks', () => ({
  useInterestStock: jest.fn(),
}));

// InterestStockButton 모킹
jest.mock('@/entities/interestStock/ui/InterestStockButton', () => {
  return function MockInterestStockButton() {
    return <div data-testid="interest-stock-button">관심</div>;
  };
});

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
  useStockInitialCandle: jest.fn().mockReturnValue({
    data: {
      Out: chartData as any,
    },
  }),
  useStockCandle: jest.fn().mockReturnValue({}),
  useStockChartData: jest.fn().mockReturnValue({
    data: chartData as any,
    handleRangeChange: jest.fn(),
    isLoading: false,
  }),
}));

import useUserStore from '@/entities/user/model/useUserStore';
import { useInterestStock } from '@/entities/interestStock/model/hooks';

const mockUseUserStore = useUserStore as unknown as jest.Mock;
const mockUseInterestStock = useInterestStock as jest.Mock;

describe('StockChart', () => {
  let queryClient: QueryClient;

  beforeEach(() => {
    jest.clearAllMocks();
    queryClient = new QueryClient({
      defaultOptions: {
        queries: {
          retry: false,
        },
      },
    });

    // 기본 모킹 설정
    mockUseUserStore.mockReturnValue({ nickname: 'testuser' });
    mockUseInterestStock.mockReturnValue({ data: { Out: [] } });
  });

  const renderWithQueryClient = (component: React.ReactElement) => {
    return render(
      <QueryClientProvider client={queryClient}>
        <MemoryRouterWrapped component={component} />
      </QueryClientProvider>,
    );
  };

  test('StockChart가 렌더링 된다', () => {
    renderWithQueryClient(
      <Suspense fallback={<StockChartSkeleton />}>
        <HighchartsStockChart stockCode="A005930" />
      </Suspense>,
    );

    // 차트 제목이 렌더링되는지 확인
    expect(screen.getByText('차트')).toBeInTheDocument();

    // 타임프레임 버튼들이 렌더링되는지 확인
    expect(screen.getByText('1분')).toBeInTheDocument();
    expect(screen.getByText('1일')).toBeInTheDocument();

    // 관심 버튼이 렌더링되는지 확인
    expect(screen.getByTestId('interest-stock-button')).toBeInTheDocument();
  });
});
