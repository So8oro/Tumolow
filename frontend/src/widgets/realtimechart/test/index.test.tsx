import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import RealtimeChart from '../index';

// useRealtimeChart 훅을 모킹 - Suspense 모드
jest.mock('@/features/realtimechart/api/realtimechart', () => ({
  useRealtimeChart: (sortBy: string) => ({
    data: {
      Out: [
        {
          stockCode: '005930',
          // name 필드 제거 - API에서 제공하지 않음
          price: 71000,
          high: 72000,
          low: 70000,
          open: 70500,
          standard: 69000,
          change: 2000,
          changeRate: 2.5,
          volume: 600000,
          amount: 42600000000,
        }
      ]
    }
  })
}));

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

describe('RealtimeChart', () => {
    beforeEach(() => {
        renderWithProviders(<RealtimeChart />);
    });

    test('RealtimeChart 컴포넌트가 렌더링 된다.', () => {
      expect(
        screen.getByTestId('realtimechart'),
      ).toBeInTheDocument();
    });

    test('RealtimeChart 컴포넌트에 탭 컴포넌트가 렌더링 된다.', () => {
      expect(
        screen.getByRole('navigation', { name: '실시간차트탭' }),
      ).toBeInTheDocument();
    });
    
    test('RealtimeChart 컴포넌트에 콘텐츠 컴포넌트가 렌더링 된다.', () => {
      expect(
        screen.getByRole('article', { name: '실시간차트콘텐츠' }),
      ).toBeInTheDocument();  
    });
});