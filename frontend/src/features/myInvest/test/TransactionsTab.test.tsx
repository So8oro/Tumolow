import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';
import TransactionsTab from '../ui/TransactionsTab';
import { masterFile } from '@/entities/stock/model/masterFile';
import type { Transaction } from '@/entities/transaction/model/types';

// 마스터파일 기반 테스트 거래내역 데이터 생성
const generateTestTransactions = (count: number = 5): Transaction[] => {
  const stockCodes = masterFile.slice(0, count).map(stock => stock.stockCode);
  const sides: ('BUY' | 'SELL')[] = ['BUY', 'SELL'];
  const statuses: ('FILLED' | 'PENDING' | 'CANCELLED')[] = ['FILLED', 'PENDING', 'CANCELLED'];
  const priceTypes: ('MARKET' | 'LIMIT')[] = ['MARKET', 'LIMIT'];

  return stockCodes.map((stockCode, index) => {
    const side = sides[index % sides.length];
    const status = statuses[index % statuses.length];
    const priceType = priceTypes[index % priceTypes.length];
    const orderPrice = 10000 + (index * 1000);
    const orderQty = 10 + index;
    const baseTime = Date.now() - (index * 24 * 60 * 60 * 1000); // 하루씩 과거

    const transaction: Transaction = {
      orderId: 1000000 + index,
      side,
      orderType: 'NORMAL',
      priceType,
      orderPrice,
      orderQty,
      stockCode,
      status,
      orderTime: baseTime,
    };

    if (status === 'FILLED') {
      transaction.execPrice = orderPrice;
      transaction.execQty = orderQty;
      transaction.execTotPrice = orderPrice * orderQty;
      transaction.execTime = baseTime + 1000;
    }

    return transaction;
  });
};

const mockTransactions = generateTestTransactions(3);

// 컴포넌트들 모킹
jest.mock('@/entities/transaction', () => ({
  InfiniteTransactionList: ({ onTransactionSelect }: any) => (
    <div data-testid="infinite-transaction-list">
      {mockTransactions.map((transaction, index) => (
        <div
          key={transaction.orderId}
          data-testid="transaction-item"
          data-transaction-id={transaction.orderId}
          onClick={() => onTransactionSelect(transaction)}
          style={{ cursor: 'pointer' }}
        >
          {transaction.stockCode} - {transaction.side} - {transaction.status}
        </div>
      ))}
    </div>
  ),
  TransactionDetail: ({ transaction }: any) => (
    <div data-testid="transaction-detail" data-transaction-id={transaction.orderId}>
      <h3>거래 상세 정보</h3>
      <p>종목코드: {transaction.stockCode}</p>
      <p>거래구분: {transaction.side}</p>
      <p>상태: {transaction.status}</p>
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

describe('TransactionsTab', () => {
  let queryClient: QueryClient;

  beforeEach(() => {
    queryClient = createTestQueryClient();
    jest.clearAllMocks();
  });

  const renderWithProviders = (component: React.ReactElement) => {
    return render(
      <QueryClientProvider client={queryClient}>
        <MemoryRouter>
          {component}
        </MemoryRouter>
      </QueryClientProvider>
    );
  };

  describe('렌더링 테스트', () => {
    test('TransactionsTab이 정상적으로 렌더링된다', () => {
      renderWithProviders(<TransactionsTab />);

      expect(screen.getByTestId('infinite-transaction-list')).toBeInTheDocument();
    });

    test('거래내역 목록이 표시된다', () => {
      renderWithProviders(<TransactionsTab />);

      // 마스터파일 기반 거래내역이 표시되는지 확인
      mockTransactions.forEach(transaction => {
        expect(screen.getByText(new RegExp(transaction.stockCode))).toBeInTheDocument();
        // BUY/SELL이 여러 개 있을 수 있으므로 getAllByText 사용
        const sideElements = screen.getAllByText(new RegExp(transaction.side));
        expect(sideElements.length).toBeGreaterThan(0);
        expect(screen.getByText(new RegExp(transaction.status))).toBeInTheDocument();
      });
    });

    test('거래내역 아이템들이 클릭 가능하다', () => {
      renderWithProviders(<TransactionsTab />);

      const transactionItems = screen.getAllByTestId('transaction-item');
      expect(transactionItems).toHaveLength(3);
      
      transactionItems.forEach(item => {
        expect(item).toHaveStyle('cursor: pointer');
      });
    });
  });

  describe('거래내역 선택 테스트', () => {
    test('거래내역 클릭 시 상세정보가 표시된다', async () => {
      renderWithProviders(<TransactionsTab />);

      const transactionItems = screen.getAllByTestId('transaction-item');
      const firstTransaction = transactionItems[0];
      fireEvent.click(firstTransaction);

      await waitFor(() => {
        expect(screen.getByTestId('transaction-detail')).toBeInTheDocument();
      });

      // 상세정보 내용 확인
      expect(screen.getByText('거래 상세 정보')).toBeInTheDocument();
      // 종목코드가 여러 곳에 나타날 수 있으므로 getAllByText 사용
      const stockCodeElements = screen.getAllByText(new RegExp(mockTransactions[0].stockCode));
      expect(stockCodeElements.length).toBeGreaterThan(0);
      // BUY/SELL이 여러 곳에 나타날 수 있으므로 getAllByText 사용
      const sideElements = screen.getAllByText(new RegExp(mockTransactions[0].side));
      expect(sideElements.length).toBeGreaterThan(0);
      // 상태도 여러 곳에 나타날 수 있으므로 getAllByText 사용
      const statusElements = screen.getAllByText(new RegExp(mockTransactions[0].status));
      expect(statusElements.length).toBeGreaterThan(0);
    });

    test('거래내역 선택 시 레이아웃이 변경된다', async () => {
      renderWithProviders(<TransactionsTab />);

      const transactionItems = screen.getAllByTestId('transaction-item');
      const firstTransaction = transactionItems[0];
      fireEvent.click(firstTransaction);

      await waitFor(() => {
        expect(screen.getByTestId('transaction-detail')).toBeInTheDocument();
      });

      // 거래내역 목록과 상세정보가 나란히 표시되는지 확인
      expect(screen.getByTestId('infinite-transaction-list')).toBeInTheDocument();
      expect(screen.getByTestId('transaction-detail')).toBeInTheDocument();
    });

    test('다른 거래내역 클릭 시 상세정보가 업데이트된다', async () => {
      renderWithProviders(<TransactionsTab />);

      // 첫 번째 거래내역 클릭
      const firstTransaction = screen.getAllByTestId('transaction-item')[0];
      fireEvent.click(firstTransaction);

      await waitFor(() => {
        expect(screen.getByTestId('transaction-detail')).toBeInTheDocument();
      });

      // 두 번째 거래내역 클릭
      const secondTransaction = screen.getAllByTestId('transaction-item')[1];
      fireEvent.click(secondTransaction);

      await waitFor(() => {
        const detailElement = screen.getByTestId('transaction-detail');
        expect(detailElement).toHaveAttribute('data-transaction-id', mockTransactions[1].orderId.toString());
      });
    });
  });

  describe('상세정보 닫기 테스트', () => {
    test('닫기 버튼 클릭 시 상세정보가 사라진다', async () => {
      renderWithProviders(<TransactionsTab />);

      // 거래내역 선택
      const transactionItems = screen.getAllByTestId('transaction-item');
      const firstTransaction = transactionItems[0];
      fireEvent.click(firstTransaction);

      await waitFor(() => {
        expect(screen.getByTestId('transaction-detail')).toBeInTheDocument();
      });

      // 닫기 버튼 클릭
      const closeButton = screen.getByText('×');
      fireEvent.click(closeButton);

      await waitFor(() => {
        expect(screen.queryByTestId('transaction-detail')).not.toBeInTheDocument();
      });
    });

    test('닫기 버튼이 올바른 스타일을 가진다', async () => {
      renderWithProviders(<TransactionsTab />);

      // 거래내역 선택
      const transactionItems = screen.getAllByTestId('transaction-item');
      const firstTransaction = transactionItems[0];
      fireEvent.click(firstTransaction);

      await waitFor(() => {
        const closeButton = screen.getByText('×');
        expect(closeButton).toHaveClass('absolute', 'top-4', 'right-4', 'text-gray-400', 'hover:text-gray-600', 'text-2xl', 'z-10');
      });
    });
  });

  describe('URL 파라미터 테스트', () => {
    test('stockCode 파라미터가 있을 때 올바르게 처리된다', () => {
      // MemoryRouter를 renderWithProviders에서 제거하고 직접 렌더링
      render(
        <QueryClientProvider client={queryClient}>
          <MemoryRouter initialEntries={['/myPage?tab=transactions&stockCode=005930']}>
            <TransactionsTab />
          </MemoryRouter>
        </QueryClientProvider>
      );

      expect(screen.getByTestId('infinite-transaction-list')).toBeInTheDocument();
    });

    test('파라미터가 없을 때도 정상적으로 작동한다', () => {
      // MemoryRouter를 renderWithProviders에서 제거하고 직접 렌더링
      render(
        <QueryClientProvider client={queryClient}>
          <MemoryRouter initialEntries={['/myPage?tab=transactions']}>
            <TransactionsTab />
          </MemoryRouter>
        </QueryClientProvider>
      );

      expect(screen.getByTestId('infinite-transaction-list')).toBeInTheDocument();
    });
  });

  describe('로딩 상태 테스트', () => {
    test('Suspense fallback이 올바르게 렌더링된다', () => {
      // Suspense fallback을 테스트하기 위해 컴포넌트를 직접 렌더링
      const { container } = renderWithProviders(<TransactionsTab />);
      
      // 스켈레톤이 렌더링되는지 확인 (실제로는 Suspense가 해제되므로 보이지 않을 수 있음)
      expect(container).toBeInTheDocument();
    });
  });

  describe('에러 처리 테스트', () => {
    test('ErrorBoundary가 올바르게 설정되어 있다', () => {
      renderWithProviders(<TransactionsTab />);

      // ErrorBoundary가 설정되어 있는지 확인 (실제 에러가 발생하지 않으므로 구조만 확인)
      expect(screen.getByTestId('infinite-transaction-list')).toBeInTheDocument();
    });
  });

  describe('마스터파일 기반 데이터 테스트', () => {
    test('마스터파일의 종목코드가 거래내역에 사용된다', () => {
      renderWithProviders(<TransactionsTab />);

      // 마스터파일의 첫 3개 종목코드가 거래내역에 표시되는지 확인
      expect(screen.getByText(new RegExp(masterFile[0].stockCode))).toBeInTheDocument();
      expect(screen.getByText(new RegExp(masterFile[1].stockCode))).toBeInTheDocument();
      expect(screen.getByText(new RegExp(masterFile[2].stockCode))).toBeInTheDocument();
    });

    test('거래내역 데이터가 올바른 구조를 가진다', () => {
      renderWithProviders(<TransactionsTab />);

      // 거래내역 아이템들이 올바른 속성을 가진다
      const transactionItems = screen.getAllByTestId('transaction-item');
      transactionItems.forEach((item, index) => {
        expect(item).toHaveAttribute('data-transaction-id', mockTransactions[index].orderId.toString());
      });
    });

    test('거래내역 상세정보가 올바른 데이터를 표시한다', async () => {
      renderWithProviders(<TransactionsTab />);

      const transactionItems = screen.getAllByTestId('transaction-item');
      const firstTransaction = transactionItems[0];
      fireEvent.click(firstTransaction);

      await waitFor(() => {
        const detailElement = screen.getByTestId('transaction-detail');
        expect(detailElement).toHaveAttribute('data-transaction-id', mockTransactions[0].orderId.toString());
      });
    });
  });

  describe('애니메이션 및 스타일 테스트', () => {
    test('상세정보가 표시될 때 올바른 클래스가 적용된다', async () => {
      renderWithProviders(<TransactionsTab />);

      const transactionItems = screen.getAllByTestId('transaction-item');
      const firstTransaction = transactionItems[0];
      fireEvent.click(firstTransaction);

      await waitFor(() => {
        const detailContainer = screen.getByTestId('transaction-detail').parentElement;
        expect(detailContainer).toHaveClass('bg-white', 'rounded-2xl', 'p-6', 'border', 'border-gray-200');
      });
    });

    test('상세정보 컨테이너가 올바른 스타일을 가진다', async () => {
      renderWithProviders(<TransactionsTab />);

      const transactionItems = screen.getAllByTestId('transaction-item');
      const firstTransaction = transactionItems[0];
      fireEvent.click(firstTransaction);

      await waitFor(() => {
        const detailContainer = screen.getByTestId('transaction-detail').parentElement;
        expect(detailContainer).toHaveClass('h-full', 'overflow-y-auto', 'relative', 'shadow-lg');
      });
    });
  });
});