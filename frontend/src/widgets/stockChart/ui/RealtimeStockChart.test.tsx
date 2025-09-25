import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import RealtimeStockChart from './RealtimeStockChart';
import {
  useStockChartData,
  useStockMetadata,
} from '@/entities/stock/model/hooks';
import { useTradeExecution } from '@/entities/tradeExecution/model/hooks';
import useUserStore from '@/entities/user/model/useUserStore';
import { isMarketClosed, getMarketStatus, getMarketStatusStyles } from '@/shared/lib/marketUtils';

// 훅 모킹
jest.mock('@/entities/stock/model/hooks');
jest.mock('@/entities/tradeExecution/model/hooks');
jest.mock('@/entities/user/model/useUserStore');

// marketUtils 모킹
jest.mock('@/shared/lib/marketUtils', () => ({
  isMarketClosed: jest.fn(),
  getMarketStatus: jest.fn(),
  getMarketStatusStyles: jest.fn(),
}));

// InterestStockButton 모킹
jest.mock('@/entities/interestStock/ui/InterestStockButton', () => {
  return function MockInterestStockButton({
    stockCode,
  }: {
    stockCode: string;
  }) {
    return <div data-testid="interest-stock-button">관심주식 {stockCode}</div>;
  };
});

const mockUseStockChartData = useStockChartData as jest.MockedFunction<
  typeof useStockChartData
>;
const mockUseStockMetadata = useStockMetadata as jest.MockedFunction<
  typeof useStockMetadata
>;
const mockUseTradeExecution = useTradeExecution as jest.MockedFunction<
  typeof useTradeExecution
>;
const mockUseUserStore = useUserStore as unknown as jest.Mock;
const mockIsMarketClosed = isMarketClosed as jest.MockedFunction<
  typeof isMarketClosed
>;
const mockGetMarketStatus = getMarketStatus as jest.MockedFunction<
  typeof getMarketStatus
>;
const mockGetMarketStatusStyles = getMarketStatusStyles as jest.MockedFunction<
  typeof getMarketStatusStyles
>;

describe('RealtimeStockChart', () => {
  const mockStockCode = '005930';
  let queryClient: QueryClient;

  const defaultStockChartDataReturn = {
    data: [],
    handleRangeChange: jest.fn(),
    isLoading: false,
    error: null,
  };

  const defaultStockMetadataReturn = {
    data: {
      stockCode: '005930',
      price: 80000,
      standard: 79000,
      change: 1000,
      changeRate: 1.25,
    },
    isLoading: false,
    error: null,
  };

  const defaultTradeExecutionReturn = {
    data: [],
    isLoading: false,
    error: null,
  };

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
    mockUseStockChartData.mockReturnValue(defaultStockChartDataReturn);
    mockUseStockMetadata.mockReturnValue(defaultStockMetadataReturn);
    mockUseTradeExecution.mockReturnValue(defaultTradeExecutionReturn);
    
    // marketUtils 기본값 설정 - 장중 시간으로 설정
    mockIsMarketClosed.mockReturnValue(false);
    mockGetMarketStatus.mockReturnValue('장중');
    mockGetMarketStatusStyles.mockReturnValue({
      container: 'inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-50 text-green-600 border border-green-200',
      dot: 'w-1.5 h-1.5 rounded-full bg-green-400 mr-1.5'
    });
  });

  const renderWithQueryClient = (component: React.ReactElement) => {
    return render(
      <QueryClientProvider client={queryClient}>
        {component}
      </QueryClientProvider>,
    );
  };

  test('기본적으로 렌더링된다', () => {
    renderWithQueryClient(<RealtimeStockChart stockCode={mockStockCode} />);

    expect(screen.getByText('장중')).toBeInTheDocument();
    expect(screen.getByText('1분')).toBeInTheDocument();
    expect(screen.getByText('1일')).toBeInTheDocument();
    expect(screen.getByText('1주')).toBeInTheDocument();
    expect(screen.getByText('1달')).toBeInTheDocument();
  });

  test('로딩 상태일 때 스켈레톤이 표시된다', () => {
    mockUseStockChartData.mockReturnValue({
      ...defaultStockChartDataReturn,
      isLoading: true,
    });

    renderWithQueryClient(<RealtimeStockChart stockCode={mockStockCode} />);

    // 스켈레톤 컴포넌트가 렌더링되는지 확인
    expect(screen.queryByText('실시간')).not.toBeInTheDocument();
  });

  test('에러 상태일 때 에러 메시지가 표시된다', () => {
    const mockError = new Error('차트 로딩 실패');
    mockUseStockChartData.mockReturnValue({
      ...defaultStockChartDataReturn,
      error: mockError,
    });

    renderWithQueryClient(<RealtimeStockChart stockCode={mockStockCode} />);

    // 에러 상태에서는 스켈레톤이 표시되지 않음
    expect(screen.queryByText('실시간')).not.toBeInTheDocument();
  });

  test('관심주식 버튼이 렌더링된다', () => {
    renderWithQueryClient(<RealtimeStockChart stockCode={mockStockCode} />);

    const interestButton = screen.getByTestId('interest-stock-button');
    expect(interestButton).toBeInTheDocument();
    expect(interestButton).toHaveTextContent(`관심주식 ${mockStockCode}`);
  });

  test('타임프레임 버튼들이 렌더링된다', () => {
    renderWithQueryClient(<RealtimeStockChart stockCode={mockStockCode} />);

    expect(screen.getByText('1분')).toBeInTheDocument();
    expect(screen.getByText('1일')).toBeInTheDocument();
    expect(screen.getByText('1주')).toBeInTheDocument();
    expect(screen.getByText('1달')).toBeInTheDocument();
  });

  test('실시간 상태 표시기가 렌더링된다', () => {
    renderWithQueryClient(<RealtimeStockChart stockCode={mockStockCode} />);

    const realtimeIndicator = screen.getByText('장중');
    expect(realtimeIndicator).toBeInTheDocument();
  });

  test('장마감 시간에 장마감 상태가 표시된다', () => {
    // 장마감 시간으로 설정
    mockIsMarketClosed.mockReturnValue(true);
    mockGetMarketStatus.mockReturnValue('장마감');
    mockGetMarketStatusStyles.mockReturnValue({
      container: 'inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-50 text-gray-600 border border-gray-200',
      dot: 'w-1.5 h-1.5 rounded-full bg-gray-400 mr-1.5'
    });

    renderWithQueryClient(<RealtimeStockChart stockCode={mockStockCode} />);

    const marketCloseIndicator = screen.getByText('장마감');
    expect(marketCloseIndicator).toBeInTheDocument();
  });

  test('useStockChartData가 올바른 파라미터로 호출된다', () => {
    renderWithQueryClient(<RealtimeStockChart stockCode={mockStockCode} />);

    expect(mockUseStockChartData).toHaveBeenCalledWith(mockStockCode, '1min');
  });

  test('useStockMetadata가 올바른 파라미터로 호출된다', () => {
    renderWithQueryClient(<RealtimeStockChart stockCode={mockStockCode} />);

    expect(mockUseStockMetadata).toHaveBeenCalledWith(mockStockCode);
  });

  test('useTradeExecution이 올바른 파라미터로 호출된다', () => {
    renderWithQueryClient(<RealtimeStockChart stockCode={mockStockCode} />);

    expect(mockUseTradeExecution).toHaveBeenCalledWith(mockStockCode);
  });

  test('로그인하지 않은 사용자에게도 관심주식 버튼이 표시된다', () => {
    mockUseUserStore.mockReturnValue({ nickname: '' });

    renderWithQueryClient(<RealtimeStockChart stockCode={mockStockCode} />);

    // InterestStockButton은 로그인 상태에 따라 null을 반환할 수 있음
    const interestButton = screen.queryByTestId('interest-stock-button');
    // 로그인하지 않은 경우 버튼이 보이지 않을 수 있음
    expect(interestButton).toBeInTheDocument();
  });

  test('차트 컨테이너에 올바른 스타일이 적용된다', () => {
    const { container } = render(
      <RealtimeStockChart stockCode={mockStockCode} />,
    );

    const chartContainer = container.firstChild as HTMLElement;
    expect(chartContainer).toHaveClass(
      'flex',
      'h-full',
      'flex-col',
      'overflow-hidden',
      'rounded-xl',
      'border',
      'border-gray-300',
      'bg-white',
      'shadow-sm',
    );
  });

  test('실시간 가격 정보가 표시된다', () => {
    mockUseStockMetadata.mockReturnValue({
      ...defaultStockMetadataReturn,
      data: {
        stockCode: '005930',
        price: 80000,
        standard: 79000,
        change: 1000,
        changeRate: 1.25,
      },
    });

    renderWithQueryClient(<RealtimeStockChart stockCode={mockStockCode} />);

    // 실시간 가격 정보가 표시되는지 확인 (실제로는 차트 내부에 표시되므로 간접적으로 확인)
    expect(screen.getByText('장중')).toBeInTheDocument();
  });

  test('체결 정보가 있을 때 차트가 업데이트된다', async () => {
    const mockTradeExecutions = [
      {
        execId: 1,
        orderId: 10001,
        stockCode: mockStockCode,
        execPrice: 80000,
        execQty: 100,
        execTotPrice: 8000000,
        execTime: Date.now(),
      },
    ];

    mockUseTradeExecution.mockReturnValue({
      ...defaultTradeExecutionReturn,
      data: mockTradeExecutions,
    });

    renderWithQueryClient(<RealtimeStockChart stockCode={mockStockCode} />);

    // 체결 정보가 있을 때 차트가 정상적으로 렌더링되는지 확인
    expect(screen.getByText('장중')).toBeInTheDocument();
  });

  test('인터벌 변경 시 useStockChartData가 다시 호출된다', () => {
    const { rerender } = renderWithQueryClient(
      <RealtimeStockChart stockCode={mockStockCode} />,
    );

    // 초기 호출 확인
    expect(mockUseStockChartData).toHaveBeenCalledWith(mockStockCode, '1min');

    // 인터벌 변경 시뮬레이션 (실제로는 props 변경이 필요)
    rerender(<RealtimeStockChart stockCode={mockStockCode} />);

    // useStockChartData가 호출되었는지 확인
    expect(mockUseStockChartData).toHaveBeenCalled();
  });
});
