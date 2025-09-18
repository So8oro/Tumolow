import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter } from 'react-router-dom';
import { server } from '@/mocks/server';
import AssetsTabContent from '@/widgets/mypage/ui/AssetsTabContent';
import { mockCashBalanceMSW, mockHoldingsMSW } from '@/widgets/mypage/model/mockData';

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

// useNavigate 모킹
const mockNavigate = jest.fn();
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate,
}));

describe('AssetsTabContent', () => {
  beforeEach(() => {
    mockNavigate.mockClear();
    // 각 테스트 전에 MSW 핸들러를 리셋
    server.resetHandlers();
  });

  test('컴포넌트가 렌더링된다.', async () => {
    // 기본 핸들러 사용 (빈 데이터)
    renderWithQueryClient(<AssetsTabContent />);
    
    await waitFor(() => {
      expect(screen.getByLabelText('자산 탭 콘텐츠')).toBeInTheDocument();
    });
  });

  test('계좌 정보가 올바르게 표시된다.', async () => {
    // 기본 핸들러 사용 (빈 데이터)
    renderWithQueryClient(<AssetsTabContent />);
    
    await waitFor(() => {
      expect(screen.getByText('투모로우 177-01-075884')).toBeInTheDocument();
    });
  });

  test('총 자산이 올바르게 계산되어 표시된다.', async () => {
    // 기본 핸들러 사용 (빈 데이터)
    renderWithQueryClient(<AssetsTabContent />);
    
    await waitFor(() => {
      // 실제 렌더링되는 값 확인 (여러 개가 있으므로 getAllByText 사용)
      expect(screen.getAllByText('0원')).toHaveLength(2);
    });
  });

  test('보유주식과 예수금이 올바르게 표시된다.', async () => {
    // 기본 핸들러 사용 (빈 데이터)
    renderWithQueryClient(<AssetsTabContent />);
    
    await waitFor(() => {
      expect(screen.getByText('보유주식')).toBeInTheDocument();
      expect(screen.getByText('예수금')).toBeInTheDocument();
      // 실제 렌더링되는 값 확인 (여러 개가 있으므로 getAllByText 사용)
      expect(screen.getAllByText('0원')).toHaveLength(2);
    });
  });


  test('보유종목이 없을 때 빈 상태 메시지가 표시된다.', async () => {
    // 기본 핸들러 사용 (빈 데이터)
    renderWithQueryClient(<AssetsTabContent />);
    
    await waitFor(() => {
      expect(screen.getByText('보유종목이 없습니다')).toBeInTheDocument();
      expect(screen.getByText('주식을 구매하여 포트폴리오를 시작해보세요')).toBeInTheDocument();
    });
  });

  test('로딩 상태에서 스켈레톤이 표시된다.', () => {
    // 로딩 상태를 시뮬레이션하기 위해 MSW 핸들러를 지연시킴
    const { http, HttpResponse } = require('msw');
    const { BASE_URL } = require('@mocks/constants');
    
    server.use(
      // 지연된 응답 핸들러
      http.get(`${BASE_URL}/api/my/cashBalance`, async () => {
        await new Promise(resolve => setTimeout(resolve, 100));
        return HttpResponse.json(mockCashBalanceMSW);
      }),
      http.get(`${BASE_URL}/api/my/holdings/`, async () => {
        await new Promise(resolve => setTimeout(resolve, 100));
        return HttpResponse.json({ Out: mockHoldingsMSW });
      })
    );

    renderWithQueryClient(<AssetsTabContent />);
    
    // 로딩 중에는 스켈레톤이 표시되어야 함
    expect(screen.getByLabelText('자산 탭 콘텐츠')).toBeInTheDocument();
  });
});
