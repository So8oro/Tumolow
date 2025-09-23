import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import MyPageLayout from '../ui/MyPageLayout';

// useWithdraw 훅 모킹
jest.mock('@/features/auth/api/useWithdraw', () => ({
  useWithdraw: () => ({
    mutate: jest.fn(),
    isPending: false,
  }),
}));

// window.confirm 모킹
const mockConfirm = jest.fn();
Object.defineProperty(window, 'confirm', {
  value: mockConfirm,
  writable: true,
});

// QueryClient 생성
const createTestQueryClient = () => new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
    },
  },
});

const renderWithProviders = (component: React.ReactElement) => {
  const queryClient = createTestQueryClient();
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>
        {component}
      </MemoryRouter>
    </QueryClientProvider>
  );
};

describe('MyPageLayout', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('MyPageLayout 컴포넌트가 렌더링되어야 한다', () => {
    renderWithProviders(
      <MyPageLayout>
        <div data-testid="test-child">Test Content</div>
      </MyPageLayout>
    );

    expect(screen.getByRole('main', { name: /my-page/i })).toBeInTheDocument();
    expect(screen.getByTestId('test-child')).toBeInTheDocument();
  });

  it('헤더 높이를 고려한 높이가 설정되어야 한다', () => {
    renderWithProviders(
      <MyPageLayout>
        <div>Test Content</div>
      </MyPageLayout>
    );

    const mainElement = screen.getByRole('main', { name: /my-page/i });
    expect(mainElement).toHaveClass('h-[calc(100vh-4rem)]');
  });

  it('회원탈퇴 버튼이 렌더링되어야 한다', () => {
    renderWithProviders(
      <MyPageLayout>
        <div>Test Content</div>
      </MyPageLayout>
    );

    expect(screen.getByText('회원탈퇴')).toBeInTheDocument();
  });

  it('회원탈퇴 버튼 클릭 시 확인 다이얼로그가 표시되어야 한다', () => {
    mockConfirm.mockReturnValue(false);
    
    renderWithProviders(
      <MyPageLayout>
        <div>Test Content</div>
      </MyPageLayout>
    );

    const withdrawButton = screen.getByText('회원탈퇴');
    fireEvent.click(withdrawButton);

    expect(mockConfirm).toHaveBeenCalledWith(
      '정말로 회원탈퇴를 하시겠습니까?\n탈퇴 후에는 모든 데이터가 삭제되며 복구할 수 없습니다.'
    );
  });
});
