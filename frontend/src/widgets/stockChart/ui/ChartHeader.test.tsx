import React from 'react';
import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ChartHeader } from './ChartHeader';

// useUserStore 모킹
jest.mock('@/entities/user/model/useUserStore', () => ({
  __esModule: true,
  default: jest.fn(),
}));

// useInterestStock 모킹
jest.mock('@/entities/interestStock/model/hooks', () => ({
  useInterestStock: jest.fn(),
}));

// InterestStockButton 모킹
jest.mock('@/entities/interestStock/ui/InterestStockButton', () => {
  return function MockInterestStockButton() {
    return <div data-testid="interest-stock-button">관심</div>;
  };
});

import useUserStore from '@/entities/user/model/useUserStore';
import { useInterestStock } from '@/entities/interestStock/model/hooks';

const mockUseUserStore = useUserStore as unknown as jest.Mock;
const mockUseInterestStock = useInterestStock as jest.Mock;

describe('ChartHeader', () => {
  let queryClient: QueryClient;

  beforeEach(() => {
    jest.clearAllMocks();
    queryClient = new QueryClient({
      defaultOptions: {
        queries: {
          retry: false,
        },
      },
    });

    // 기본 모킹 설정
    mockUseUserStore.mockReturnValue({ nickname: 'testuser' });
    mockUseInterestStock.mockReturnValue({ data: { Out: [] } });
  });

  const renderWithQueryClient = (component: React.ReactElement) => {
    return render(
      <QueryClientProvider client={queryClient}>
        {component}
      </QueryClientProvider>,
    );
  };

  test('기본 제목이 렌더링된다', () => {
    renderWithQueryClient(<ChartHeader stockCode="005930" />);

    expect(screen.getByText('차트')).toBeInTheDocument();
  });

  test('커스텀 제목이 렌더링된다', () => {
    const customTitle = '커스텀 차트';
    renderWithQueryClient(
      <ChartHeader title={customTitle} stockCode="005930" />,
    );

    expect(screen.getByText(customTitle)).toBeInTheDocument();
  });

  test('InterestStockButton이 렌더링된다', () => {
    renderWithQueryClient(<ChartHeader stockCode="005930" />);

    expect(screen.getByTestId('interest-stock-button')).toBeInTheDocument();
  });

  test('헤더에 올바른 스타일이 적용된다', () => {
    const { container } = renderWithQueryClient(
      <ChartHeader stockCode="005930" />,
    );

    const header = container.firstChild as HTMLElement;
    expect(header).toHaveClass(
      'flex',
      'items-center',
      'justify-between',
      'px-4',
      'py-3',
    );
  });

  test('커스텀 className이 적용된다', () => {
    const customClassName = 'custom-header';
    const { container } = renderWithQueryClient(
      <ChartHeader className={customClassName} stockCode="005930" />,
    );

    const header = container.firstChild as HTMLElement;
    expect(header).toHaveClass(customClassName);
  });

  test('제목에 올바른 스타일이 적용된다', () => {
    renderWithQueryClient(
      <ChartHeader title="테스트 차트" stockCode="005930" />,
    );

    const title = screen.getByText('테스트 차트');
    expect(title).toHaveClass('text-[15px]', 'font-semibold', 'text-gray-900');
  });
});
