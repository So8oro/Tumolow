import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import MyPageLayout from '../ui/MyPageLayout';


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

describe('MyPageLayout', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('MyPageLayout 컴포넌트가 렌더링되어야 한다', () => {
    renderWithProviders(
      <MyPageLayout>
        <div data-testid="test-child">Test Content</div>
      </MyPageLayout>
    );

    expect(screen.getByRole('main', { name: /my-page/i })).toBeInTheDocument();
    expect(screen.getByTestId('test-child')).toBeInTheDocument();
  });

  it('헤더 높이를 고려한 높이가 설정되어야 한다', () => {
    renderWithProviders(
      <MyPageLayout>
        <div>Test Content</div>
      </MyPageLayout>
    );

    const mainElement = screen.getByRole('main', { name: /my-page/i });
    expect(mainElement).toHaveClass('h-[calc(100vh-4rem)]');
  });

});
