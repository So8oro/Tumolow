import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import ProtectedLayout from '@/shared/ui/ProtectedLayout';
import { QueryProvider } from '@/app/providers/QueryProvider';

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
  test('로그인이 되면 자식이 렌더링 된다', async () => {
    jest.mock('@/entities/user/model/requests', () => ({
      getMe: jest.fn().mockResolvedValue({
        data: {
          data: {
            nickname: 'test',
            userId: 1,
          },
        },
      }),
    }));
    render(<AppUnderTest />);
    await waitFor(() => {
      expect(
        screen.getByRole('main', { name: 'protected-area' }),
      ).toBeInTheDocument();
    });
  });
  test('로그인이 안되면 로그인페이지로 이동한다.', async () => {
    jest.mock('@/entities/user/model/requests', () => ({
      getMe: jest.fn().mockRejectedValueOnce(new Error('403 Forbidden')),
    }));
    render(<AppUnderTest />);
    await waitFor(() => {
      expect(
        screen.getByRole('main', { name: 'login-page' }),
      ).toBeInTheDocument();
    });
  });
});
