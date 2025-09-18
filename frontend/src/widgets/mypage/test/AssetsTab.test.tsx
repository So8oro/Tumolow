import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter } from 'react-router-dom';
import { server } from '@/mocks/server';
import AssetsTab from '@/widgets/mypage/ui/AssetsTab';
import AssetsTabContent from '@/widgets/mypage/ui/AssetsTabContent';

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

describe('자산 탭', () => {
  beforeEach(() => {
    // 각 테스트 전에 MSW 핸들러를 리셋
    server.resetHandlers();
  });

  test('자산 탭이 렌더링된다.', async () => {
    renderWithQueryClient(<AssetsTab />);
    
    await waitFor(() => {
      expect(screen.getByLabelText('자산 탭 콘텐츠')).toBeInTheDocument();
    });
  });

  test('계좌 정보가 렌더링된다.', async () => {
    renderWithQueryClient(<AssetsTab />);
    
    await waitFor(() => {
      expect(screen.getByText('투모로우 177-01-075884')).toBeInTheDocument();
    });
  });

  test('보유주식과 예수금이 표시된다.', async () => {
    renderWithQueryClient(<AssetsTab />);
    
    await waitFor(() => {
      expect(screen.getByText('보유주식')).toBeInTheDocument();
      expect(screen.getByText('예수금')).toBeInTheDocument();
      // 실제 렌더링되는 값 확인 (여러 개가 있으므로 getAllByText 사용)
      expect(screen.getAllByText('0원')).toHaveLength(2);
    });
  });

  test('MSW를 통해 API 데이터가 올바르게 표시된다.', async () => {
    renderWithQueryClient(<AssetsTab />);
    
    await waitFor(() => {
      // 실제 렌더링되는 값 확인 (여러 개가 있으므로 getAllByText 사용)
      expect(screen.getAllByText('0원')).toHaveLength(2);
      
      // 보유종목이 없을 때 빈 상태 메시지 확인
      expect(screen.getByText('보유종목이 없습니다')).toBeInTheDocument();
    });
  });

  test('보유종목이 없을 때 빈 상태 메시지가 표시된다.', async () => {
    // 기본 핸들러 사용 (빈 데이터)
    renderWithQueryClient(<AssetsTab />);
    
    await waitFor(() => {
      expect(screen.getByText('보유종목이 없습니다')).toBeInTheDocument();
      expect(screen.getByText('주식을 구매하여 포트폴리오를 시작해보세요')).toBeInTheDocument();
    });
  });

});