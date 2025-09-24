import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter } from 'react-router-dom';
import ProtectedLayout from '../ui/ProtectedLayout';

// useMe 훅 모킹
const mockUseMe = jest.fn();
jest.mock('@/features/auth/api/me', () => ({
  useMe: (options?: any) => mockUseMe(options),
}));

// useNavigate 모킹
const mockNavigate = jest.fn();
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate,
}));

// toast 모킹
jest.mock('sonner', () => ({
  toast: {
    error: jest.fn(),
  },
}));

describe('ProtectedLayout', () => {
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
  });

  it('useMe가 suspense: false 옵션으로 호출된다', () => {
    mockUseMe.mockReturnValue({
      data: { userId: 1, nickname: 'test' },
      isLoading: false,
      error: null,
    });

    render(
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <ProtectedLayout />
        </BrowserRouter>
      </QueryClientProvider>,
    );

    expect(mockUseMe).toHaveBeenCalledWith({ suspense: false });
  });

  it('로딩 중일 때 로딩 화면을 표시한다', () => {
    mockUseMe.mockReturnValue({
      data: null,
      isLoading: true,
      error: null,
    });

    render(
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <ProtectedLayout />
        </BrowserRouter>
      </QueryClientProvider>,
    );

    expect(screen.getByText('로딩 중...')).toBeInTheDocument();
  });

  it('에러가 있을 때 UI 뼈대를 표시한다', () => {
    mockUseMe.mockReturnValue({
      data: null,
      isLoading: false,
      error: new Error('Unauthorized'),
    });

    render(
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <ProtectedLayout />
        </BrowserRouter>
      </QueryClientProvider>,
    );

    // 에러 시에도 UI 뼈대가 표시되는지 확인
    expect(screen.getByLabelText('protected-layout')).toBeInTheDocument();
    expect(
      screen.getByText('네트워크 연결을 확인하고 있습니다...'),
    ).toBeInTheDocument();
  });

  it('사용자 데이터가 없을 때 UI 뼈대를 표시한다', () => {
    mockUseMe.mockReturnValue({
      data: null,
      isLoading: false,
      error: null,
    });

    render(
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <ProtectedLayout />
        </BrowserRouter>
      </QueryClientProvider>,
    );

    // 데이터가 없어도 UI 뼈대는 표시
    expect(screen.getByLabelText('protected-layout')).toBeInTheDocument();
  });

  it('사용자 데이터가 있을 때 정상적으로 렌더링된다', () => {
    mockUseMe.mockReturnValue({
      data: { userId: 1, nickname: 'test' },
      isLoading: false,
      error: null,
    });

    render(
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <ProtectedLayout />
        </BrowserRouter>
      </QueryClientProvider>,
    );

    expect(screen.getByLabelText('protected-layout')).toBeInTheDocument();
  });
});
