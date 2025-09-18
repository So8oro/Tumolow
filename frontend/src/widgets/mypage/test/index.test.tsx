import { render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter } from 'react-router-dom';
import { server } from '@/mocks/server';
import MyPage from '../index';

// MSW 서버 설정
beforeAll(() => server.listen());
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

const createTestQueryClient = () => new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
    },
  },
});

const renderWithQueryClient = (component: React.ReactElement) => {
  const testQueryClient = createTestQueryClient();
  return render(
    <BrowserRouter>
      <QueryClientProvider client={testQueryClient}>
        {component}
      </QueryClientProvider>
    </BrowserRouter>
  );
};

const mockNavigate = jest.fn();
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate,
}));

describe('마이페이지', () => {
  beforeEach(() => {
    mockNavigate.mockClear();
  });

  test('마이페이지가 렌더링된다.', async () => {
    renderWithQueryClient(<MyPage />);
    
    await waitFor(() => {
      expect(screen.getByLabelText('마이페이지 사이드바')).toBeInTheDocument();
      expect(screen.getByLabelText('자산 탭')).toBeInTheDocument();
      expect(screen.getByLabelText('거래내역 탭')).toBeInTheDocument();
    });
  });

  test('기본적으로 자산 탭이 활성화되어 있다.', async () => {
    renderWithQueryClient(<MyPage />);
    
    await waitFor(() => {
      expect(screen.getByLabelText('자산 탭 콘텐츠')).toBeInTheDocument();
      expect(screen.getByText('투모로우 177-01-075884')).toBeInTheDocument();
    });
  });
});