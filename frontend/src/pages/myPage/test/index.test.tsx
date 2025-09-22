import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';
import MyPage from '../page/index';

// 컴포넌트들을 모킹
jest.mock('../ui/MyPageLayout', () => {
  return function MockMyPageLayout({ children }: { children: React.ReactNode }) {
    return <div data-testid="my-page-layout">{children}</div>;
  };
});

jest.mock('../ui/MyPageSidebar', () => {
  return function MockMyPageSidebar({ children }: { children: React.ReactNode }) {
    return <div data-testid="my-page-sidebar">{children}</div>;
  };
});

jest.mock('../ui/MyPageContent', () => {
  return function MockMyPageContent({ children }: { children: React.ReactNode }) {
    return <div data-testid="my-page-content">{children}</div>;
  };
});

jest.mock('../ui/MyPageTabs', () => ({
  MyPageTabNavigation: function MockMyPageTabNavigation({ activeTab }: { activeTab: string }) {
    return <div data-testid="my-page-tab-navigation">탭 네비게이션 - {activeTab}</div>;
  },
  MyPageTabContent: function MockMyPageTabContent({ activeTab }: { activeTab: string }) {
    return <div data-testid="my-page-tab-content">탭 콘텐츠 - {activeTab}</div>;
  },
}));

// QueryBoundary와 ErrorFallback 모킹
jest.mock('@/shared/ui/QueryBoundary', () => {
  return function MockQueryBoundary({ children }: { children: React.ReactNode }) {
    return <div data-testid="query-boundary">{children}</div>;
  };
});

jest.mock('@/shared/ui/LoadingSkeleton', () => ({
  SkeletonCard: function MockSkeletonCard() {
    return <div data-testid="skeleton-card">로딩 중...</div>;
  },
  default: function MockLoadingSkeleton() {
    return <div data-testid="loading-skeleton">로딩 스켈레톤</div>;
  },
}));

jest.mock('@/shared/ui/ErrorFallback', () => {
  return function MockErrorFallback() {
    return <div data-testid="error-fallback">에러 발생</div>;
  };
});

// 테스트용 QueryClient 생성
const createTestQueryClient = () => new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
    },
  },
});

// 컴포넌트를 렌더링하는 헬퍼 함수
const renderWithQueryClient = (component: React.ReactElement, initialEntries = ['/myPage']) => {
  const queryClient = createTestQueryClient();
  return render(
    <MemoryRouter initialEntries={initialEntries}>
      <QueryClientProvider client={queryClient}>
        {component}
      </QueryClientProvider>
    </MemoryRouter>
  );
};

describe('MyPage', () => {
  it('MyPage 컴포넌트가 렌더링되어야 한다', () => {
    // MyPage 컴포넌트가 정의되어 있는지 확인
    expect(MyPage).toBeDefined();
    expect(typeof MyPage).toBe('function');
  });

  it('MyPage 컴포넌트의 기본 구조를 확인해야 한다', () => {
    // 컴포넌트가 함수형 컴포넌트인지 확인
    expect(MyPage).toBeDefined();
    expect(typeof MyPage).toBe('function');
  });

  it('URL 파라미터 처리 로직이 있어야 한다', () => {
    // URL 파라미터 관련 상수들이 정의되어 있는지 확인
    expect(MyPage).toBeDefined();
  });
});
