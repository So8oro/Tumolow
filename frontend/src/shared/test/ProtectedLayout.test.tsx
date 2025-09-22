import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import ProtectedLayout from '@/shared/ui/ProtectedLayout';
import { QueryProvider } from '@/app/providers/QueryProvider';

// useMe 훅을 모킹
jest.mock('@/features/auth/api/me', () => ({
  useMe: jest.fn(),
}));

function AppUnderTest() {
  return (
    <QueryProvider>
      <MemoryRouter initialEntries={['/test']}>
        <Routes>
          <Route path="/test" element={<ProtectedLayout />}>
            <Route
              path=""
              element={<main aria-label="protected-area">protected</main>}
            />
          </Route>
          <Route
            path="/login"
            element={<main aria-label="login-page">login</main>}
          />
        </Routes>
      </MemoryRouter>
    </QueryProvider>
  );
}

describe('ProtectedRoute', () => {
  const mockUseMe = require('@/features/auth/api/me').useMe;

  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('로그인이 되면 자식이 렌더링 된다', async () => {
    mockUseMe.mockReturnValue({
      data: {
        data: {
          nickname: 'test',
          userId: 1,
        },
      },
      isLoading: false,
      error: null,
    });

    render(<AppUnderTest />);
    
    await waitFor(() => {
      expect(
        screen.getByRole('main', { name: 'protected-area' }),
      ).toBeInTheDocument();
    });
  });

  test('로그인이 안되면 로그인페이지로 이동한다.', async () => {
    mockUseMe.mockReturnValue({
      data: null,
      isLoading: false,
      error: new Error('403 Forbidden'),
    });

    render(<AppUnderTest />);
    
    await waitFor(() => {
      expect(
        screen.getByRole('main', { name: 'login-page' }),
      ).toBeInTheDocument();
    });
  });

  test('로딩 중일 때 로딩 스피너가 표시된다', () => {
    mockUseMe.mockReturnValue({
      data: null,
      isLoading: true,
      error: null,
    });

    render(<AppUnderTest />);
    
    expect(screen.getByText('로딩 중...')).toBeInTheDocument();
  });
});
