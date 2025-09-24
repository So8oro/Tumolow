import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import InterestStockButton from './InterestStockButton';

// useUserStore 모킹
jest.mock('@/entities/user/model/useUserStore', () => ({
  __esModule: true,
  default: jest.fn(),
}));

// useInterestStock 모킹
jest.mock('@/entities/interestStock/model/hooks', () => ({
  useInterestStock: jest.fn(),
}));

// useDeleteInterestStock 모킹
jest.mock('@/features/deleteInterestStock/api/hooks', () => ({
  useDeleteInterestStock: jest.fn(),
}));

// usePostInterestStock 모킹
jest.mock('@/features/postInterestStock/api/hooks', () => ({
  usePostInterestStock: jest.fn(),
}));

// InterestHeart 컴포넌트 모킹
jest.mock('@/entities/interestStock/ui/InterestHeart', () => {
  return function MockInterestHeart({
    stockName,
    isInterestStock,
    onClick,
    className,
  }: any) {
    return (
      <button
        data-testid="interest-heart"
        data-stock-name={stockName}
        data-is-interest={isInterestStock}
        onClick={onClick}
        className={className}
        aria-label={`${stockName} 관심 ${isInterestStock ? '삭제' : '추가'}`}
      >
        {isInterestStock ? '❤️' : '🤍'}
      </button>
    );
  };
});

// getCompanyName 모킹
jest.mock('@/entities/stock/model/masterFile', () => ({
  getCompanyName: jest.fn((stockCode: string) => {
    const names: Record<string, string> = {
      '005930': '삼성전자',
      '000660': 'SK하이닉스',
    };
    return names[stockCode] || '알 수 없는 종목';
  }),
}));

import useUserStore from '@/entities/user/model/useUserStore';
import { useInterestStock } from '@/entities/interestStock/model/hooks';
import { useDeleteInterestStock } from '@/features/deleteInterestStock/api/hooks';
import { usePostInterestStock } from '@/features/postInterestStock/api/hooks';

const mockUseUserStore = useUserStore as unknown as jest.Mock;

// helper: selector 스타일의 zustand store 모킹
const withNickname = (nickname: any) => (selector: (s: any) => any) =>
  selector({ nickname });
const mockUseInterestStock = useInterestStock as jest.Mock;
const mockUseDeleteInterestStock = useDeleteInterestStock as jest.Mock;
const mockUsePostInterestStock = usePostInterestStock as jest.Mock;

describe('InterestStockButton', () => {
  let queryClient: QueryClient;
  const mockDeleteInterestStock = jest.fn();
  const mockPostInterestStock = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    queryClient = new QueryClient({
      defaultOptions: {
        queries: {
          retry: false,
        },
      },
    });

    // 기본 모킹 설정 (selector 패턴)
    mockUseUserStore.mockImplementation(withNickname('testuser'));
    mockUseInterestStock.mockReturnValue({ data: { Out: [] } });
    mockUseDeleteInterestStock.mockReturnValue({
      mutate: mockDeleteInterestStock,
    });
    mockUsePostInterestStock.mockReturnValue({ mutate: mockPostInterestStock });
  });

  const renderWithQueryClient = (component: React.ReactElement) => {
    return render(
      <QueryClientProvider client={queryClient}>
        {component}
      </QueryClientProvider>,
    );
  };

  test('로그인하지 않은 사용자에게는 null을 반환한다', () => {
    mockUseUserStore.mockImplementation(withNickname(''));

    const { container } = renderWithQueryClient(
      <InterestStockButton stockCode="005930" />,
    );

    expect(container.firstChild).toBeNull();
  });

  test('닉네임이 공백인 경우 null을 반환한다', () => {
    mockUseUserStore.mockImplementation(withNickname('   '));

    const { container } = renderWithQueryClient(
      <InterestStockButton stockCode="005930" />,
    );

    expect(container.firstChild).toBeNull();
  });

  test('로그인한 사용자에게는 InterestHeart가 렌더링된다', () => {
    mockUseUserStore.mockImplementation(withNickname('testuser'));
    mockUseInterestStock.mockReturnValue({
      data: { Out: [{ stockCode: '005930' }] },
    });

    renderWithQueryClient(<InterestStockButton stockCode="005930" />);

    // InterestHeart가 렌더링되는지 확인 (Heart 아이콘이 있는지)
    const heartButton = screen.getByRole('button');
    expect(heartButton).toBeInTheDocument();
  });

  test('관심주식이 아닌 경우 관심 추가 함수가 호출된다', () => {
    mockUseUserStore.mockImplementation(withNickname('testuser'));
    mockUseInterestStock.mockReturnValue({
      data: { Out: [] }, // 관심주식 목록이 비어있음
    });

    renderWithQueryClient(<InterestStockButton stockCode="005930" />);

    const heartButton = screen.getByRole('button');
    fireEvent.click(heartButton);

    expect(mockPostInterestStock).toHaveBeenCalledWith('005930');
  });

  test('관심주식인 경우 관심 삭제 함수가 호출된다', () => {
    mockUseUserStore.mockImplementation(withNickname('testuser'));
    mockUseInterestStock.mockReturnValue({
      data: { Out: [{ stockCode: '005930' }] }, // 관심주식 목록에 포함
    });

    renderWithQueryClient(<InterestStockButton stockCode="005930" />);

    const heartButton = screen.getByRole('button');
    fireEvent.click(heartButton);

    expect(mockDeleteInterestStock).toHaveBeenCalledWith('005930');
  });

  test('stockName prop이 제공되면 해당 이름을 사용한다', () => {
    mockUseUserStore.mockImplementation(withNickname('testuser'));
    mockUseInterestStock.mockReturnValue({ data: { Out: [] } });

    renderWithQueryClient(
      <InterestStockButton stockCode="005930" stockName="커스텀 종목명" />,
    );

    const heartButton = screen.getByRole('button');
    expect(heartButton).toHaveAttribute(
      'aria-label',
      '커스텀 종목명 관심 추가',
    );
  });

  test('stockName prop이 없으면 getCompanyName을 사용한다', () => {
    mockUseUserStore.mockImplementation(withNickname('testuser'));
    mockUseInterestStock.mockReturnValue({ data: { Out: [] } });

    renderWithQueryClient(<InterestStockButton stockCode="005930" />);

    const heartButton = screen.getByRole('button');
    expect(heartButton).toHaveAttribute('aria-label', '삼성전자 관심 추가');
  });

  test('className prop이 올바르게 전달된다', () => {
    mockUseUserStore.mockImplementation(withNickname('testuser'));
    mockUseInterestStock.mockReturnValue({ data: { Out: [] } });

    renderWithQueryClient(
      <InterestStockButton stockCode="005930" className="custom-class" />,
    );

    const heartButton = screen.getByRole('button');
    expect(heartButton).toHaveClass('custom-class');
  });
});
