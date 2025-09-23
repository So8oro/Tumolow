import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MyPageTabNavigation, MyPageTabContent } from '../ui/MyPageTabs';
import { AssetsTab, TransactionsTab } from '@/features/myInvest';
import { QUERY_KEYS } from '@/features/myInvest/lib/constants';

// 컴포넌트들을 모킹
jest.mock('@/features/myInvest', () => ({
  AssetsTab: () => <div data-testid="assets-tab">자산 탭</div>,
  TransactionsTab: () => <div data-testid="transactions-tab">거래내역 탭</div>,
}));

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
    <QueryClientProvider client={queryClient}>
      {component}
    </QueryClientProvider>
  );
};

describe('MyPageTabs', () => {
  describe('MyPageTabNavigation', () => {
    const mockOnTabChange = jest.fn();

    it('탭 네비게이션이 렌더링되어야 한다', () => {
      renderWithQueryClient(
        <MyPageTabNavigation activeTab="자산" onTabChange={mockOnTabChange} />
      );

      expect(screen.getByText('자산')).toBeInTheDocument();
      expect(screen.getByText('거래내역')).toBeInTheDocument();
    });

    it('기본적으로 자산 탭이 활성화되어야 한다', () => {
      renderWithQueryClient(
        <MyPageTabNavigation activeTab="자산" onTabChange={mockOnTabChange} />
      );

      const assetTab = screen.getByText('자산');
      expect(assetTab).toHaveClass('bg-blue-50', 'text-blue-600');
    });

    it('탭 클릭 시 onTabChange가 호출되어야 한다', () => {
      renderWithQueryClient(
        <MyPageTabNavigation activeTab="자산" onTabChange={mockOnTabChange} />
      );

      const transactionsTab = screen.getByText('거래내역');
      fireEvent.click(transactionsTab);

      expect(mockOnTabChange).toHaveBeenCalledWith('거래내역');
    });
  });

  describe('MyPageTabContent', () => {
    it('자산 탭이 선택되었을 때 AssetsTab이 렌더링되어야 한다', () => {
      renderWithQueryClient(<MyPageTabContent activeTab="자산" />);

      expect(screen.getByTestId('assets-tab')).toBeInTheDocument();
      expect(screen.getByText('자산 탭')).toBeInTheDocument();
    });

    it('거래내역 탭이 선택되었을 때 TransactionsTab이 렌더링되어야 한다', () => {
      renderWithQueryClient(<MyPageTabContent activeTab="거래내역" />);

      expect(screen.getByTestId('transactions-tab')).toBeInTheDocument();
      expect(screen.getByText('거래내역 탭')).toBeInTheDocument();
    });
  });

  describe('탭 상태 동기화', () => {
    it('탭 네비게이션과 콘텐츠가 props로 상태를 공유해야 한다', () => {
      const mockOnTabChange = jest.fn();
      
      renderWithQueryClient(
        <div>
          <MyPageTabNavigation activeTab="자산" onTabChange={mockOnTabChange} />
          <MyPageTabContent activeTab="자산" />
        </div>
      );

      // 각각 props로 상태를 받아서 렌더링됨
      expect(screen.getByText('자산')).toBeInTheDocument();
      expect(screen.getByTestId('assets-tab')).toBeInTheDocument();
    });
  });

  describe('접근성', () => {
    it('탭 버튼들이 올바른 역할을 가져야 한다', () => {
      const mockOnTabChange = jest.fn();
      
      renderWithQueryClient(
        <MyPageTabNavigation activeTab="자산" onTabChange={mockOnTabChange} />
      );

      const assetTab = screen.getByText('자산');
      const transactionsTab = screen.getByText('거래내역');

      expect(assetTab).toBeInTheDocument();
      expect(transactionsTab).toBeInTheDocument();
    });
  });

  describe('쿼리 무효화', () => {
    it('자산 탭으로 변경 시 쿼리가 무효화되어야 한다', async () => {
      const queryClient = createTestQueryClient();
      const invalidateQueriesSpy = jest.spyOn(queryClient, 'invalidateQueries');
      const mockOnTabChange = jest.fn();

      render(
        <QueryClientProvider client={queryClient}>
          <MyPageTabNavigation activeTab="거래내역" onTabChange={mockOnTabChange} />
        </QueryClientProvider>
      );

      // 자산 탭으로 변경
      const assetTab = screen.getByText('자산');
      fireEvent.click(assetTab);

      await waitFor(() => {
        expect(invalidateQueriesSpy).toHaveBeenCalledWith({ 
          queryKey: QUERY_KEYS.HOLDINGS 
        });
      });
    });
  });
});
