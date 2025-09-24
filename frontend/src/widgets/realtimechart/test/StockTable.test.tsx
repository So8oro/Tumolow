import { render, screen, fireEvent } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { StockTable } from '../ui/StockTable';
import { masterFile } from '@/entities/stock/model/masterFile';
import type { StockDetail } from '../model/realtimechartTypes';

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
  return function MockInterestStockButton({ stockCode }: any) {
    // 첫 번째 종목만 관심종목으로 설정
    const isInterestStock = stockCode === '005930';
    return (
      <button
        data-testid="interest-stock-button"
        data-stock-code={stockCode}
        data-is-interest={isInterestStock ? 'true' : 'false'}
        onClick={e => e.stopPropagation()}
      >
        {isInterestStock ? '❤️' : '🤍'}
      </button>
    );
  };
});

// InterestHeart 컴포넌트 모킹
jest.mock('@/entities/interestStock/ui/InterestHeart', () => {
  return function MockInterestHeart({
    stockName,
    isInterestStock,
    onClick,
    className,
  }: any) {
    return (
      <button
        data-testid="interest-heart"
        data-stock-name={stockName}
        data-is-interest={isInterestStock}
        onClick={onClick}
        className={className}
      >
        {isInterestStock ? '❤️' : '🤍'}
      </button>
    );
  };
});

import useUserStore from '@/entities/user/model/useUserStore';
import { useInterestStock } from '@/entities/interestStock/model/hooks';

const mockUseUserStore = useUserStore as unknown as jest.Mock;
const mockUseInterestStock = useInterestStock as jest.Mock;

// getLogo 함수 모킹
jest.mock('@/shared/lib/logoLoader', () => ({
  getLogo: jest.fn((stockCode: string) => `/mock/${stockCode}.png`),
}));

// 마스터파일 기반 테스트 데이터 생성
const generateTestStockData = (count: number = 5): StockDetail[] => {
  return masterFile.slice(0, count).map((stock, index) => {
    const seed = stock.stockCode
      .split('')
      .reduce((acc, char) => acc + char.charCodeAt(0), 0);
    const baseRandom = ((seed * 9301 + 49297) % 233280) / 233280;
    const basePrice = 10000 + index * 1000 + Math.floor(baseRandom * 50000);
    const change = Math.floor((baseRandom - 0.5) * basePrice * 0.1);
    const price = Math.max(1000, basePrice + change);
    const changeRate = Number(
      ((change / (basePrice - change)) * 100).toFixed(2),
    );

    return {
      stockCode: stock.stockCode,
      name: stock.companyName,
      price: price,
      high: price + Math.floor(baseRandom * 1000),
      low: Math.max(1000, price - Math.floor(baseRandom * 1000)),
      open: basePrice,
      standard: basePrice - change,
      change: change,
      changeRate: changeRate,
      volume: Math.floor(baseRandom * 10000000) + 100000,
      amount: price * (Math.floor(baseRandom * 10000000) + 100000),
    };
  });
};

const mockStocks = generateTestStockData(3);
const mockOnStockClick = jest.fn();
const mockOnFavoriteClick = jest.fn();
const mockInterestStockCodes = [mockStocks[0].stockCode]; // 첫 번째 종목만 관심종목으로 설정

describe('StockTable', () => {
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
        {component}
      </QueryClientProvider>,
    );
  };

  describe('렌더링 테스트', () => {
    test('StockTable이 정상적으로 렌더링된다', () => {
      renderWithQueryClient(
        <StockTable
          stocks={mockStocks}
          selectedTab="거래대금"
          currentPage={1}
          itemsPerPage={10}
          onStockClick={mockOnStockClick}
          onFavoriteClick={mockOnFavoriteClick}
          interestStockCodes={mockInterestStockCodes}
        />,
      );

      expect(screen.getByLabelText('주식 데이터')).toBeInTheDocument();
    });

    test('주식 데이터가 테이블에 표시된다', () => {
      renderWithQueryClient(
        <StockTable
          stocks={mockStocks}
          selectedTab="거래대금"
          currentPage={1}
          itemsPerPage={10}
          onStockClick={mockOnStockClick}
          onFavoriteClick={mockOnFavoriteClick}
          interestStockCodes={mockInterestStockCodes}
        />,
      );

      // 마스터파일의 첫 3개 종목이 표시되는지 확인
      expect(screen.getByText(masterFile[0].companyName)).toBeInTheDocument();
      expect(screen.getByText(masterFile[1].companyName)).toBeInTheDocument();
      expect(screen.getByText(masterFile[2].companyName)).toBeInTheDocument();
    });

    test('순위가 올바르게 표시된다', () => {
      renderWithQueryClient(
        <StockTable
          stocks={mockStocks}
          selectedTab="거래대금"
          currentPage={1}
          itemsPerPage={10}
          onStockClick={mockOnStockClick}
          onFavoriteClick={mockOnFavoriteClick}
          interestStockCodes={mockInterestStockCodes}
        />,
      );

      expect(screen.getByText('1')).toBeInTheDocument();
      expect(screen.getByText('2')).toBeInTheDocument();
      expect(screen.getByText('3')).toBeInTheDocument();
    });

    test('2페이지에서 순위가 올바르게 표시된다', () => {
      renderWithQueryClient(
        <StockTable
          stocks={mockStocks}
          selectedTab="거래대금"
          currentPage={2}
          itemsPerPage={10}
          onStockClick={mockOnStockClick}
          onFavoriteClick={mockOnFavoriteClick}
        />,
      );

      expect(screen.getByText('11')).toBeInTheDocument();
      expect(screen.getByText('12')).toBeInTheDocument();
      expect(screen.getByText('13')).toBeInTheDocument();
    });
  });

  describe('탭별 헤더 테스트', () => {
    test('거래대금 탭에서 올바른 헤더가 표시된다', () => {
      renderWithQueryClient(
        <StockTable
          stocks={mockStocks}
          selectedTab="거래대금"
          currentPage={1}
          itemsPerPage={10}
          onStockClick={mockOnStockClick}
          onFavoriteClick={mockOnFavoriteClick}
          interestStockCodes={mockInterestStockCodes}
        />,
      );

      expect(screen.getByText('종목')).toBeInTheDocument();
      expect(screen.getByText('현재가')).toBeInTheDocument();
      expect(screen.getByText('등락률')).toBeInTheDocument();
      expect(screen.getByText('거래대금 많은 순')).toBeInTheDocument();
    });

    test('거래량 탭에서 올바른 헤더가 표시된다', () => {
      renderWithQueryClient(
        <StockTable
          stocks={mockStocks}
          selectedTab="거래량"
          interestStockCodes={mockInterestStockCodes}
          currentPage={1}
          itemsPerPage={10}
          onStockClick={mockOnStockClick}
          onFavoriteClick={mockOnFavoriteClick}
        />,
      );

      expect(screen.getByText('종목')).toBeInTheDocument();
      expect(screen.getByText('현재가')).toBeInTheDocument();
      expect(screen.getByText('등락률')).toBeInTheDocument();
      expect(screen.getByText('거래량 많은 순')).toBeInTheDocument();
    });

    test('급상승 탭에서 올바른 헤더가 표시된다', () => {
      renderWithQueryClient(
        <StockTable
          stocks={mockStocks}
          selectedTab="급상승"
          interestStockCodes={mockInterestStockCodes}
          currentPage={1}
          itemsPerPage={10}
          onStockClick={mockOnStockClick}
          onFavoriteClick={mockOnFavoriteClick}
        />,
      );

      expect(screen.getByText('종목')).toBeInTheDocument();
      expect(screen.getByText('현재가')).toBeInTheDocument();
      expect(screen.getByText('등락률 높은 순')).toBeInTheDocument();
    });

    test('급하락 탭에서 올바른 헤더가 표시된다', () => {
      renderWithQueryClient(
        <StockTable
          stocks={mockStocks}
          selectedTab="급하락"
          interestStockCodes={mockInterestStockCodes}
          currentPage={1}
          itemsPerPage={10}
          onStockClick={mockOnStockClick}
          onFavoriteClick={mockOnFavoriteClick}
        />,
      );

      expect(screen.getByText('종목')).toBeInTheDocument();
      expect(screen.getByText('현재가')).toBeInTheDocument();
      expect(screen.getByText('등락률 낮은 순')).toBeInTheDocument();
    });
  });

  describe('상호작용 테스트', () => {
    test('주식 행 클릭 시 onStockClick이 호출된다', () => {
      renderWithQueryClient(
        <StockTable
          stocks={mockStocks}
          selectedTab="거래대금"
          currentPage={1}
          itemsPerPage={10}
          onStockClick={mockOnStockClick}
          onFavoriteClick={mockOnFavoriteClick}
          interestStockCodes={mockInterestStockCodes}
        />,
      );

      // InterestStockButton이 아닌 다른 부분을 클릭 (종목명 부분)
      const stockNameElement = screen.getByText(masterFile[0].companyName);
      fireEvent.click(stockNameElement);

      expect(mockOnStockClick).toHaveBeenCalledWith(mockStocks[0]);
    });

    test('InterestStockButton 컴포넌트가 올바르게 렌더링된다', () => {
      renderWithQueryClient(
        <StockTable
          stocks={mockStocks}
          selectedTab="거래대금"
          currentPage={1}
          itemsPerPage={10}
          onStockClick={mockOnStockClick}
          onFavoriteClick={mockOnFavoriteClick}
          interestStockCodes={mockInterestStockCodes}
        />,
      );

      const interestButtons = screen.getAllByTestId('interest-stock-button');
      expect(interestButtons).toHaveLength(3);

      // 첫 번째 종목은 관심종목으로 설정되어 있음
      expect(interestButtons[0]).toHaveAttribute('data-is-interest', 'true');
      expect(interestButtons[0]).toHaveTextContent('❤️');

      // 나머지 종목들은 관심종목이 아님
      expect(interestButtons[1]).toHaveAttribute('data-is-interest', 'false');
      expect(interestButtons[1]).toHaveTextContent('🤍');
      expect(interestButtons[2]).toHaveAttribute('data-is-interest', 'false');
      expect(interestButtons[2]).toHaveTextContent('🤍');
    });

    test('InterestStockButton이 렌더링된다', () => {
      renderWithQueryClient(
        <StockTable
          stocks={mockStocks}
          selectedTab="거래대금"
          currentPage={1}
          itemsPerPage={10}
          onStockClick={mockOnStockClick}
          onFavoriteClick={mockOnFavoriteClick}
          interestStockCodes={mockInterestStockCodes}
        />,
      );

      const interestButtons = screen.getAllByTestId('interest-stock-button');
      expect(interestButtons).toHaveLength(3);
    });

    test('InterestStockButton 클릭 시 이벤트 전파가 중단된다', () => {
      renderWithQueryClient(
        <StockTable
          stocks={mockStocks}
          selectedTab="거래대금"
          currentPage={1}
          itemsPerPage={10}
          onStockClick={mockOnStockClick}
          onFavoriteClick={mockOnFavoriteClick}
          interestStockCodes={mockInterestStockCodes}
        />,
      );

      const interestButtons = screen.getAllByTestId('interest-stock-button');
      const firstInterestButton = interestButtons[0];

      fireEvent.click(firstInterestButton);

      // onStockClick이 호출되지 않아야 함 (이벤트 전파 중단)
      expect(mockOnStockClick).not.toHaveBeenCalled();
      // InterestStockButton은 자체적으로 관심주식 상태를 관리하므로 onFavoriteClick과는 별개
    });
  });

  describe('데이터 표시 테스트', () => {
    test('가격이 올바른 형식으로 표시된다', () => {
      renderWithQueryClient(
        <StockTable
          stocks={mockStocks}
          selectedTab="거래대금"
          currentPage={1}
          itemsPerPage={10}
          onStockClick={mockOnStockClick}
          onFavoriteClick={mockOnFavoriteClick}
          interestStockCodes={mockInterestStockCodes}
        />,
      );

      // 가격이 숫자로 표시되는지 확인
      const priceElements = screen.getAllByText(/\d+원/);
      expect(priceElements.length).toBeGreaterThan(0);
    });

    test('등락률이 올바른 형식으로 표시된다', () => {
      renderWithQueryClient(
        <StockTable
          stocks={mockStocks}
          selectedTab="거래대금"
          currentPage={1}
          itemsPerPage={10}
          onStockClick={mockOnStockClick}
          onFavoriteClick={mockOnFavoriteClick}
          interestStockCodes={mockInterestStockCodes}
        />,
      );

      // 등락률이 % 형식으로 표시되는지 확인
      const changeRateElements = screen.getAllByText(/%/);
      expect(changeRateElements.length).toBeGreaterThan(0);
    });

    test('거래대금 탭에서 거래대금이 표시된다', () => {
      renderWithQueryClient(
        <StockTable
          stocks={mockStocks}
          selectedTab="거래대금"
          currentPage={1}
          itemsPerPage={10}
          onStockClick={mockOnStockClick}
          onFavoriteClick={mockOnFavoriteClick}
          interestStockCodes={mockInterestStockCodes}
        />,
      );

      // 거래대금이 억원 단위로 표시되는지 확인
      const amountElements = screen.getAllByText(/억원/);
      expect(amountElements.length).toBeGreaterThan(0);
    });

    test('거래량 탭에서 거래량이 표시된다', () => {
      renderWithQueryClient(
        <StockTable
          stocks={mockStocks}
          selectedTab="거래량"
          interestStockCodes={mockInterestStockCodes}
          currentPage={1}
          itemsPerPage={10}
          onStockClick={mockOnStockClick}
          onFavoriteClick={mockOnFavoriteClick}
        />,
      );

      // 거래량이 주 단위로 표시되는지 확인
      const volumeElements = screen.getAllByText(/주/);
      expect(volumeElements.length).toBeGreaterThan(0);
    });
  });

  describe('빈 데이터 테스트', () => {
    test('빈 배열이 전달되면 테이블이 빈 상태로 렌더링된다', () => {
      renderWithQueryClient(
        <StockTable
          stocks={[]}
          selectedTab="거래대금"
          currentPage={1}
          itemsPerPage={10}
          onStockClick={mockOnStockClick}
          onFavoriteClick={mockOnFavoriteClick}
          interestStockCodes={[]}
        />,
      );

      expect(screen.getByLabelText('주식 데이터')).toBeInTheDocument();
      // 헤더는 여전히 표시되어야 함
      expect(screen.getByText('종목')).toBeInTheDocument();
      expect(screen.getByText('현재가')).toBeInTheDocument();
    });
  });
});
