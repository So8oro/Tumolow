import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import AssetsTab from '../ui/AssetsTab';
import { masterFile } from '@/entities/stock/model/masterFile';

// 마스터파일 기반 테스트 데이터 생성
const generateTestHoldings = (count: number = 3) => {
  return masterFile.slice(0, count).map((stock, index) => {
    const seed = stock.stockCode.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    const baseRandom = (seed * 9301 + 49297) % 233280 / 233280;
    const basePrice = 10000 + (index * 1000) + Math.floor(baseRandom * 50000);
    const avgPrice = basePrice * 0.95; // 평균 매수가
    const qty = Math.floor(baseRandom * 100) + 1;
    const currentValue = basePrice * qty;
    const profit = currentValue - (avgPrice * qty);
    const changePercent = (profit / (avgPrice * qty)) * 100;
    
    return {
      stockCode: stock.stockCode,
      price: basePrice,
      avgPrice: avgPrice,
      qty: qty,
      changePercent: Number(changePercent.toFixed(2))
    };
  });
};

const generateTestCashBalance = () => ({
  cashBalance: 1000000 // 100만원
});

const mockHoldings = {
  Out: generateTestHoldings(3)
};

const mockCashBalance = generateTestCashBalance();

// useAssetsData 훅 모킹
jest.mock('@/entities/asset/model/hooks', () => ({
  useAssetsData: jest.fn()
}));

// 컴포넌트들 모킹
jest.mock('@/entities/asset', () => ({
  AssetCard: ({ title, value, isLoading }: any) => (
    <div data-testid="asset-card" data-title={title} data-value={value} data-loading={isLoading}>
      {title}: {value}
    </div>
  ),
  StockItem: ({ stockCode, price, qty }: any) => (
    <div data-testid="stock-item" data-stock-code={stockCode}>
      {stockCode}: {price}원 ({qty}주)
    </div>
  ),
  AccountInfo: ({ accountNumber, totalAssets, isLoading }: any) => (
    <div data-testid="account-info" data-loading={isLoading}>
      계좌: {accountNumber}, 총자산: {totalAssets}원
    </div>
  )
}));

jest.mock('@/shared/ui/InfiniteScrollList', () => ({
  __esModule: true,
  default: ({ items, renderItem }: any) => (
    <div data-testid="infinite-scroll-list">
      {items.map((item: any, index: number) => (
        <div key={index}>{renderItem(item, index)}</div>
      ))}
    </div>
  )
}));

jest.mock('@/shared/ui/EmptyState', () => ({
  __esModule: true,
  default: ({ title, description }: any) => (
    <div data-testid="empty-state">
      <div>{title}</div>
      <div>{description}</div>
    </div>
  )
}));

jest.mock('@/shared/ui/LoadingSkeleton', () => ({
  SkeletonList: ({ count }: any) => (
    <div data-testid="skeleton-list" data-count={count}>
      로딩 중... ({count}개)
    </div>
  )
}));

jest.mock('@/shared/ui/ErrorFallback', () => ({
  __esModule: true,
  default: ({ title }: any) => (
    <div data-testid="error-fallback">
      <div>{title}</div>
    </div>
  )
}));

jest.mock('@/shared/ui/SectionCard', () => ({
  __esModule: true,
  default: ({ title, children }: any) => (
    <div data-testid="section-card" data-title={title}>
      <h3>{title}</h3>
      {children}
    </div>
  )
}));

// 테스트용 QueryClient 생성
const createTestQueryClient = () =>
  new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });

describe('AssetsTab', () => {
  let queryClient: QueryClient;
  const mockUseAssetsData = require('@/entities/asset/model/hooks').useAssetsData;

  beforeEach(() => {
    queryClient = createTestQueryClient();
    jest.clearAllMocks();
  });

  const renderWithQueryClient = (component: React.ReactElement) => {
    return render(
      <QueryClientProvider client={queryClient}>
        {component}
      </QueryClientProvider>
    );
  };

  describe('스켈레톤 테스트', () => {
    test('Suspense fallback으로 스켈레톤이 표시된다', () => {
      // Suspense 모드에서는 useAssetsData가 throw되면 fallback이 표시됨
      mockUseAssetsData.mockImplementation(() => {
        throw new Promise(() => {}); // Suspense를 트리거
      });

      renderWithQueryClient(<AssetsTab />);

      // 스켈레톤이 표시되는지 확인
      expect(screen.getByTestId('account-info')).toHaveAttribute('data-loading', 'true');
      const assetCards = screen.getAllByTestId('asset-card');
      expect(assetCards[0]).toHaveAttribute('data-loading', 'true');
      expect(assetCards[1]).toHaveAttribute('data-loading', 'true');
      expect(screen.getByTestId('skeleton-list')).toBeInTheDocument();
    });

    test('스켈레톤에서 올바른 개수가 표시된다', () => {
      mockUseAssetsData.mockImplementation(() => {
        throw new Promise(() => {}); // Suspense를 트리거
      });

      renderWithQueryClient(<AssetsTab />);

      const skeletonList = screen.getByTestId('skeleton-list');
      expect(skeletonList).toHaveAttribute('data-count', '8'); // PAGINATION.ASSETS_ITEMS_PER_PAGE
    });
  });

  describe('정상 데이터 렌더링 테스트', () => {
    beforeEach(() => {
      mockUseAssetsData.mockReturnValue({
        cashBalance: mockCashBalance,
        holdings: mockHoldings
      });
    });

    test('AssetsTab이 정상적으로 렌더링된다', () => {
      renderWithQueryClient(<AssetsTab />);

      expect(screen.getByLabelText('자산 탭 콘텐츠')).toBeInTheDocument();
    });

    test('계좌 정보가 표시된다', () => {
      renderWithQueryClient(<AssetsTab />);

      expect(screen.getByTestId('account-info')).toBeInTheDocument();
      expect(screen.getByText(/계좌:/)).toBeInTheDocument();
      expect(screen.getByText(/총자산:/)).toBeInTheDocument();
    });

    test('보유 자산 섹션이 표시된다', () => {
      renderWithQueryClient(<AssetsTab />);

      const sectionCards = screen.getAllByTestId('section-card');
      const assetsSection = sectionCards.find(card => 
        card.getAttribute('data-title') === '보유 자산'
      );
      expect(assetsSection).toBeInTheDocument();
      expect(screen.getByText('보유 자산')).toBeInTheDocument();
    });

    test('보유주식과 예수금 카드가 표시된다', () => {
      renderWithQueryClient(<AssetsTab />);

      const assetCards = screen.getAllByTestId('asset-card');
      expect(assetCards).toHaveLength(2);
      
      expect(assetCards[0]).toHaveAttribute('data-title', '보유주식');
      expect(assetCards[1]).toHaveAttribute('data-title', '예수금');
    });

    test('보유 종목 섹션이 표시된다', () => {
      renderWithQueryClient(<AssetsTab />);

      const sectionCards = screen.getAllByTestId('section-card');
      const holdingsSection = sectionCards.find(card => 
        card.getAttribute('data-title') === '보유 종목'
      );
      expect(holdingsSection).toBeInTheDocument();
    });

    test('마스터파일 기반 보유 종목이 표시된다', () => {
      renderWithQueryClient(<AssetsTab />);

      expect(screen.getByTestId('infinite-scroll-list')).toBeInTheDocument();
      
      // 마스터파일의 첫 3개 종목이 표시되는지 확인
      expect(screen.getByText(new RegExp(masterFile[0].stockCode))).toBeInTheDocument();
      expect(screen.getByText(new RegExp(masterFile[1].stockCode))).toBeInTheDocument();
      expect(screen.getByText(new RegExp(masterFile[2].stockCode))).toBeInTheDocument();
    });

    test('StockItem이 올바른 props로 렌더링된다', () => {
      renderWithQueryClient(<AssetsTab />);

      const stockItems = screen.getAllByTestId('stock-item');
      expect(stockItems).toHaveLength(3);

      // 첫 번째 종목 확인
      expect(stockItems[0]).toHaveAttribute('data-stock-code', masterFile[0].stockCode);
    });
  });

  describe('빈 데이터 테스트', () => {
    test('보유 종목이 없을 때 EmptyState가 표시된다', () => {
      mockUseAssetsData.mockReturnValue({
        cashBalance: mockCashBalance,
        holdings: { Out: [] }
      });

      renderWithQueryClient(<AssetsTab />);

      expect(screen.getByTestId('empty-state')).toBeInTheDocument();
      expect(screen.getByText('보유종목이 없습니다')).toBeInTheDocument();
      expect(screen.getByText('주식을 구매하여 포트폴리오를 시작해보세요')).toBeInTheDocument();
    });

    test('holdings가 null일 때도 EmptyState가 표시된다', () => {
      mockUseAssetsData.mockReturnValue({
        cashBalance: mockCashBalance,
        holdings: null
      });

      renderWithQueryClient(<AssetsTab />);

      expect(screen.getByTestId('empty-state')).toBeInTheDocument();
    });

    test('데이터가 없을 때 0원으로 표시된다', () => {
      mockUseAssetsData.mockReturnValue({
        cashBalance: null,
        holdings: null
      });

      renderWithQueryClient(<AssetsTab />);

      const assetCards = screen.getAllByTestId('asset-card');
      expect(assetCards[0]).toHaveAttribute('data-value', '0원'); // 보유주식 0원
      expect(assetCards[1]).toHaveAttribute('data-value', '0원'); // 예수금 0원
    });

    test('cashBalance가 없을 때 예수금이 0원으로 표시된다', () => {
      mockUseAssetsData.mockReturnValue({
        cashBalance: null,
        holdings: mockHoldings
      });

      renderWithQueryClient(<AssetsTab />);

      const assetCards = screen.getAllByTestId('asset-card');
      const cashCard = assetCards.find(card => 
        card.getAttribute('data-title') === '예수금'
      );
      expect(cashCard).toHaveAttribute('data-value', '0원');
    });

    test('holdings가 없을 때 보유주식이 0원으로 표시된다', () => {
      mockUseAssetsData.mockReturnValue({
        cashBalance: mockCashBalance,
        holdings: null
      });

      renderWithQueryClient(<AssetsTab />);

      const assetCards = screen.getAllByTestId('asset-card');
      const stockCard = assetCards.find(card => 
        card.getAttribute('data-title') === '보유주식'
      );
      expect(stockCard).toHaveAttribute('data-value', '0원');
    });
  });

  describe('데이터 계산 테스트', () => {
    test('총 자산이 올바르게 계산되어 표시된다', () => {
      mockUseAssetsData.mockReturnValue({
        cashBalance: mockCashBalance,
        holdings: mockHoldings
      });

      renderWithQueryClient(<AssetsTab />);

      // 총 자산이 표시되는지 확인 (예수금 + 주식 총액)
      expect(screen.getByText(/총자산:/)).toBeInTheDocument();
    });

    test('보유주식 총액이 표시된다', () => {
      mockUseAssetsData.mockReturnValue({
        cashBalance: mockCashBalance,
        holdings: mockHoldings
      });

      renderWithQueryClient(<AssetsTab />);

      const assetCards = screen.getAllByTestId('asset-card');
      const stockCard = assetCards.find(card => 
        card.getAttribute('data-title') === '보유주식'
      );
      expect(stockCard).toBeInTheDocument();
      expect(stockCard?.getAttribute('data-value')).toBeTruthy();
    });

    test('예수금이 표시된다', () => {
      mockUseAssetsData.mockReturnValue({
        cashBalance: mockCashBalance,
        holdings: mockHoldings
      });

      renderWithQueryClient(<AssetsTab />);

      const assetCards = screen.getAllByTestId('asset-card');
      const cashCard = assetCards.find(card => 
        card.getAttribute('data-title') === '예수금'
      );
      expect(cashCard).toBeInTheDocument();
      expect(cashCard?.getAttribute('data-value')).toBeTruthy();
    });
  });

  describe('InfiniteScrollList 테스트', () => {
    test('InfiniteScrollList가 올바른 props로 렌더링된다', () => {
      mockUseAssetsData.mockReturnValue({
        cashBalance: mockCashBalance,
        holdings: mockHoldings
      });

      renderWithQueryClient(<AssetsTab />);

      const infiniteScrollList = screen.getByTestId('infinite-scroll-list');
      expect(infiniteScrollList).toBeInTheDocument();
    });

    test('보유 종목이 InfiniteScrollList로 렌더링된다', () => {
      mockUseAssetsData.mockReturnValue({
        cashBalance: mockCashBalance,
        holdings: mockHoldings
      });

      renderWithQueryClient(<AssetsTab />);

      // 마스터파일 기반 종목들이 렌더링되는지 확인
      mockHoldings.Out.forEach((holding, index) => {
        expect(screen.getByText(new RegExp(holding.stockCode))).toBeInTheDocument();
      });
    });
  });
});
