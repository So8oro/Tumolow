jest.mock('@/features/auth/api/me', () => ({
  useMe: jest.fn(),
}));

// useUserStore 모킹
jest.mock('@/entities/user/model/useUserStore', () => ({
  __esModule: true,
  default: jest.fn(),
}));

import { render, screen } from '@testing-library/react';
import Header from '@/widgets/header';
import MemoryRouterWrapped from '@/app/routes/MemoryRouterWrapped';

import * as meApi from '@/features/auth/api/me';
import useUserStore from '@/entities/user/model/useUserStore';
const mockedUseMe = meApi.useMe as jest.Mock;
const mockUseUserStore = useUserStore as unknown as jest.Mock;

describe('Header', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    // 기본 useUserStore 모킹 설정 (selector 패턴)
    mockUseUserStore.mockImplementation((selector: any) =>
      selector({ nickname: '' }),
    );
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  const renderHeader = () =>
    render(<MemoryRouterWrapped component={<Header />} />);

  test('헤더에 로고가 렌더링 된다.', () => {
    mockedUseMe.mockReturnValue({
      data: null,
      isLoading: false,
      isError: false,
    });
    renderHeader();
    expect(screen.getByRole('img', { name: 'logo-image' })).toBeInTheDocument();
  });

  test('로딩 중이면 로그인 버튼이 보인다', () => {
    mockedUseMe.mockReturnValue({
      data: undefined,
      isLoading: true,
      isError: false,
    });
    renderHeader();
    // Suspense fallback으로 GoToLoginButton이 표시됨
    expect(
      screen.getByRole('link', { name: 'login-button' }),
    ).toBeInTheDocument();
  });

  test('비로그인 상태면 로그인 버튼이 보인다', () => {
    mockedUseMe.mockReturnValue({
      data: null,
      isLoading: false,
      isError: false,
    });
    renderHeader();
    expect(
      screen.getByRole('link', { name: 'login-button' }),
    ).toBeInTheDocument();
  });

  test('로그인 상태면 유저 메뉴가 보인다', () => {
    mockedUseMe.mockReturnValue({
      data: {
        data: {
          nickname: '이찬',
          userId: 1,
        },
      },
      isLoading: false,
      isError: false,
    });

    // useUserStore 모킹 - 로그인 상태 (selector 패턴)
    mockUseUserStore.mockImplementation((selector: any) =>
      selector({ nickname: '이찬' }),
    );

    renderHeader();
    expect(screen.getByText(/이찬/)).toBeInTheDocument();
    expect(screen.getByLabelText('logout-button')).toBeInTheDocument();
  });
});
