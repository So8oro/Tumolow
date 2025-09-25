import { render } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import MeBootstrap from '../MeBootstrap';

// useMe 훅 모킹
const mockUseMe = jest.fn();
jest.mock('@/features/auth/api/me', () => ({
  useMe: () => mockUseMe(),
}));

// getMe API 모킹
const mockGetMe = jest.fn();
jest.mock('@/entities/user/model/requests', () => ({
  getMe: mockGetMe,
}));

describe('MeBootstrap', () => {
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

    // 기본 useMe 반환값 설정
    mockUseMe.mockReturnValue({
      data: null,
      isLoading: false,
      error: null,
    });
  });

  it('컴포넌트가 렌더링되면 useMe가 호출된다', () => {
    render(
      <QueryClientProvider client={queryClient}>
        <MeBootstrap />
      </QueryClientProvider>,
    );

    expect(mockUseMe).toHaveBeenCalled();
  });

  it('OAuth 파라미터가 있을 때 쿼리 캐시를 무효화한다', () => {
    // URLSearchParams를 직접 모킹하여 OAuth 파라미터 감지 시뮬레이션
    const mockURLSearchParams = jest.fn().mockImplementation(() => ({
      has: (key: string) => key === 'code' || key === 'state',
      get: (key: string) => null, // 토큰 파라미터는 없는 것으로 설정
    }));

    // URLSearchParams 생성자를 모킹
    const originalURLSearchParams = global.URLSearchParams;
    global.URLSearchParams = mockURLSearchParams as any;

    const invalidateQueriesSpy = jest.spyOn(queryClient, 'invalidateQueries');

    render(
      <QueryClientProvider client={queryClient}>
        <MeBootstrap />
      </QueryClientProvider>,
    );

    expect(invalidateQueriesSpy).toHaveBeenCalledWith({ queryKey: ['me'] });

    // 원래 URLSearchParams 복원
    global.URLSearchParams = originalURLSearchParams;
  });

  it('OAuth 파라미터가 없을 때는 쿼리 캐시를 무효화하지 않는다', () => {
    // URLSearchParams를 직접 모킹하여 OAuth 파라미터가 없는 상황 시뮬레이션
    const mockURLSearchParams = jest.fn().mockImplementation(() => ({
      has: (key: string) => false,
      get: (key: string) => null,
    }));

    // URLSearchParams 생성자를 모킹
    const originalURLSearchParams = global.URLSearchParams;
    global.URLSearchParams = mockURLSearchParams as any;

    const invalidateQueriesSpy = jest.spyOn(queryClient, 'invalidateQueries');

    render(
      <QueryClientProvider client={queryClient}>
        <MeBootstrap />
      </QueryClientProvider>,
    );

    expect(invalidateQueriesSpy).not.toHaveBeenCalled();

    // 원래 URLSearchParams 복원
    global.URLSearchParams = originalURLSearchParams;
  });

  it('state 파라미터만 있어도 쿼리 캐시를 무효화한다', () => {
    // URLSearchParams를 직접 모킹하여 state 파라미터만 있는 상황 시뮬레이션
    const mockURLSearchParams = jest.fn().mockImplementation(() => ({
      has: (key: string) => key === 'state',
      get: (key: string) => null, // 토큰 파라미터는 없는 것으로 설정
    }));

    // URLSearchParams 생성자를 모킹
    const originalURLSearchParams = global.URLSearchParams;
    global.URLSearchParams = mockURLSearchParams as any;

    const invalidateQueriesSpy = jest.spyOn(queryClient, 'invalidateQueries');

    render(
      <QueryClientProvider client={queryClient}>
        <MeBootstrap />
      </QueryClientProvider>,
    );

    expect(invalidateQueriesSpy).toHaveBeenCalledWith({ queryKey: ['me'] });

    // 원래 URLSearchParams 복원
    global.URLSearchParams = originalURLSearchParams;
  });

  it('토큰 파라미터가 있을 때 localStorage에 저장한다', () => {
    // localStorage 모킹
    const mockLocalStorage = {
      setItem: jest.fn(),
      getItem: jest.fn(),
      removeItem: jest.fn(),
      clear: jest.fn(),
    };
    Object.defineProperty(window, 'localStorage', {
      value: mockLocalStorage,
    });

    // window.history.replaceState 모킹
    const mockReplaceState = jest.fn();
    Object.defineProperty(window.history, 'replaceState', {
      value: mockReplaceState,
    });

    // URLSearchParams를 직접 모킹하여 토큰 파라미터가 있는 상황 시뮬레이션
    const mockURLSearchParams = jest.fn().mockImplementation(() => ({
      has: (key: string) => key === 'access_token' || key === 'refresh_token',
      get: (key: string) => {
        if (key === 'access_token') return 'test-access-token';
        if (key === 'refresh_token') return 'test-refresh-token';
        return null;
      },
    }));

    // URLSearchParams 생성자를 모킹
    const originalURLSearchParams = global.URLSearchParams;
    global.URLSearchParams = mockURLSearchParams as any;

    render(
      <QueryClientProvider client={queryClient}>
        <MeBootstrap />
      </QueryClientProvider>,
    );

    // localStorage에 토큰이 저장되었는지 확인
    expect(mockLocalStorage.setItem).toHaveBeenCalledWith(
      'accessToken',
      'test-access-token',
    );
    expect(mockLocalStorage.setItem).toHaveBeenCalledWith(
      'refreshToken',
      'test-refresh-token',
    );

    // URL에서 토큰 파라미터가 제거되었는지 확인
    expect(mockReplaceState).toHaveBeenCalled();

    // 원래 URLSearchParams 복원
    global.URLSearchParams = originalURLSearchParams;
  });
});
