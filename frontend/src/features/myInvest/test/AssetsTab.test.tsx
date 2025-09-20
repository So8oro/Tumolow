import { render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';
import AssetsTab from '../ui/AssetsTab';
import { useAssetsData } from '@/entities/asset/model/hooks';
import { 
  calculateStockTotals, 
  calculateTotalAssets,
  calculateStockProfit,
  getProfitColorClass,
  getProfitBgColorClass
} from '@/entities/asset/lib/assetUtils';
import { CashBalanceResponse, HoldingsResponse } from '@/entities/asset/model/types';

// 훅들을 모킹
jest.mock('@/entities/asset/model/hooks', () => ({
  useAssetsData: jest.fn(),
}));

jest.mock('@/entities/asset/lib/assetUtils', () => ({
  calculateStockTotals: jest.fn(),
  calculateTotalAssets: jest.fn(),
  calculateStockProfit: jest.fn(),
  getProfitColorClass: jest.fn(),
  getProfitBgColorClass: jest.fn(),
}));

const mockUseAssetsData = useAssetsData as jest.MockedFunction<typeof useAssetsData>;
const mockCalculateStockTotals = calculateStockTotals as jest.MockedFunction<typeof calculateStockTotals>;
const mockCalculateTotalAssets = calculateTotalAssets as jest.MockedFunction<typeof calculateTotalAssets>;
const mockCalculateStockProfit = calculateStockProfit as jest.MockedFunction<typeof calculateStockProfit>;
const mockGetProfitColorClass = getProfitColorClass as jest.MockedFunction<typeof getProfitColorClass>;
const mockGetProfitBgColorClass = getProfitBgColorClass as jest.MockedFunction<typeof getProfitBgColorClass>;

// 테스트용 QueryClient 생성
const createTestQueryClient = () => new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
    },
  },
});

// 컴포넌트를 렌더링하는 헬퍼 함수
const renderWithQueryClient = (component: React.ReactElement) => {
  const queryClient = createTestQueryClient();
  return render(
    <MemoryRouter>
      <QueryClientProvider client={queryClient}>
        {component}
      </QueryClientProvider>
    </MemoryRouter>
  );
};

describe('AssetsTab', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    
    // 기본 모킹 설정
    mockCalculateStockProfit.mockReturnValue(10);
    mockGetProfitColorClass.mockReturnValue('text-red-500');
    mockGetProfitBgColorClass.mockReturnValue('bg-red-50');
  });

  describe('로딩 상태', () => {
    it('로딩 중일 때 스켈레톤을 표시해야 한다', () => {
      mockUseAssetsData.mockReturnValue({
        cashBalance: undefined,
        holdings: undefined,
        isLoading: true,
        isError: false,
        error: null,
        refetch: jest.fn(),
      });

      renderWithQueryClient(<AssetsTab />);

      expect(screen.getByLabelText('자산 탭 콘텐츠')).toBeInTheDocument();
      expect(screen.getByText('보유 자산')).toBeInTheDocument();
      expect(screen.getByText('보유 종목')).toBeInTheDocument();
    });
  });

  describe('에러 상태', () => {
    it('에러 발생 시 에러 메시지를 표시해야 한다', () => {
      const error = new Error('데이터 로드 실패');
      mockUseAssetsData.mockReturnValue({
        cashBalance: undefined,
        holdings: undefined,
        isLoading: false,
        isError: true,
        error,
        refetch: jest.fn(),
      });

      renderWithQueryClient(<AssetsTab />);

      expect(screen.getByText('데이터를 불러올 수 없습니다')).toBeInTheDocument();
    });
  });

  describe('성공 상태', () => {
    const mockCashBalance: CashBalanceResponse = { cashBalance: 1000000 };
    const mockHoldings: HoldingsResponse = {
      Out: [
        {
          stockCode: 'AAPL',
          price: 150,
          avgPrice: 140,
          qty: 10,
          changePercent: 7.14
        },
        {
          stockCode: 'GOOGL',
          price: 2800,
          avgPrice: 2900,
          qty: 5,
          changePercent: -3.45
        }
      ]
    };

    const mockStockTotals = {
      totalStockValue: 15500,
      totalStockAvgValue: 15900,
      totalStockProfit: -400,
      totalStockProfitPercent: -2.52
    };

    const mockTotalAssets = {
      totalValue: 1015500,
      totalProfit: -400,
      totalProfitPercent: -0.04
    };

    beforeEach(() => {
      mockUseAssetsData.mockReturnValue({
        cashBalance: mockCashBalance,
        holdings: mockHoldings,
        isLoading: false,
        isError: false,
        error: null,
        refetch: jest.fn(),
      });

      mockCalculateStockTotals.mockReturnValue(mockStockTotals);
      mockCalculateTotalAssets.mockReturnValue(mockTotalAssets);
    });

    it('자산 정보를 올바르게 표시해야 한다', () => {
      renderWithQueryClient(<AssetsTab />);

      expect(screen.getByText(/177-01-075884/)).toBeInTheDocument();
      expect(screen.getByText('보유 자산')).toBeInTheDocument();
      expect(screen.getByText('보유 종목')).toBeInTheDocument();
    });

    it('보유주식과 예수금 카드를 표시해야 한다', () => {
      renderWithQueryClient(<AssetsTab />);

      expect(screen.getByText('보유주식')).toBeInTheDocument();
      expect(screen.getByText('예수금')).toBeInTheDocument();
    });

    it('보유종목 목록을 표시해야 한다', () => {
      renderWithQueryClient(<AssetsTab />);

      // StockItem 컴포넌트가 렌더링되는지 확인 (회사명이 표시되지 않을 수 있음)
      expect(screen.getByText('150원')).toBeInTheDocument();
      expect(screen.getByText('2,800원')).toBeInTheDocument();
    });

    it('계산 함수들이 올바른 인자로 호출되어야 한다', () => {
      renderWithQueryClient(<AssetsTab />);

      expect(mockCalculateStockTotals).toHaveBeenCalledWith(mockHoldings.Out);
      expect(mockCalculateTotalAssets).toHaveBeenCalledWith(
        mockCashBalance.cashBalance,
        mockStockTotals
      );
    });
  });

  describe('빈 데이터 상태', () => {
    it('보유종목이 없을 때 빈 상태를 표시해야 한다', () => {
      const mockCashBalance: CashBalanceResponse = { cashBalance: 1000000 };
      const mockHoldings: HoldingsResponse = { Out: [] };

      mockUseAssetsData.mockReturnValue({
        cashBalance: mockCashBalance,
        holdings: mockHoldings,
        isLoading: false,
        isError: false,
        error: null,
        refetch: jest.fn(),
      });

      mockCalculateStockTotals.mockReturnValue({
        totalStockValue: 0,
        totalStockAvgValue: 0,
        totalStockProfit: 0,
        totalStockProfitPercent: 0
      });

      mockCalculateTotalAssets.mockReturnValue({
        totalValue: 1000000,
        totalProfit: 0,
        totalProfitPercent: 0
      });

      renderWithQueryClient(<AssetsTab />);

      expect(screen.getByText('보유종목이 없습니다')).toBeInTheDocument();
      expect(screen.getByText('주식을 구매하여 포트폴리오를 시작해보세요')).toBeInTheDocument();
    });
  });

  describe('접근성', () => {
    it('올바른 aria-label을 가져야 한다', () => {
      mockUseAssetsData.mockReturnValue({
        cashBalance: undefined,
        holdings: undefined,
        isLoading: true,
        isError: false,
        error: null,
        refetch: jest.fn(),
      });

      renderWithQueryClient(<AssetsTab />);

      expect(screen.getByLabelText('자산 탭 콘텐츠')).toBeInTheDocument();
    });
  });
});
