import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import RealtimeChartContent from '../ui/RealtimeChartContent';

// useRealtimeChart 훅을 모킹 - Suspense 모드에서는 data가 항상 존재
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

describe('RealtimeChartContent', () => {
  test('RealtimeChartContent가 렌더링 된다.', () => {
    renderWithProviders(<RealtimeChartContent selectedTab="거래대금" />);
    expect(screen.getByLabelText('실시간차트콘텐츠')).toBeInTheDocument();
  });

  test('RealtimeChartContent에 주식 데이터가 렌더링 된다.', () => {
    renderWithProviders(<RealtimeChartContent selectedTab="거래대금" />);
    expect(screen.getByLabelText('주식 데이터')).toBeInTheDocument();
  });

});