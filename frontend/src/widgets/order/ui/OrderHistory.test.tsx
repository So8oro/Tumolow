import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { toast } from 'sonner';
import OrderHistory from './OrderHistory';
import { useOrderHistory, useCancelOrder } from '@/entities/order/model/hooks';
import { getCompanyName } from '@/entities/stock/model/masterFile';

// 훅들 모킹
jest.mock('@/entities/order/model/hooks');
jest.mock('@/entities/stock/model/masterFile');
jest.mock('@/shared/lib/logoLoader', () => ({
  getLogo: jest.fn((stockCode: string) => `/mock/${stockCode}.png`),
}));
jest.mock('sonner', () => ({
  toast: {
    success: jest.fn(),
    error: jest.fn(),
  },
}));

const mockUseOrderHistory = useOrderHistory as jest.MockedFunction<
  typeof useOrderHistory
>;
const mockUseCancelOrder = useCancelOrder as jest.MockedFunction<
  typeof useCancelOrder
>;
const mockGetCompanyName = getCompanyName as jest.MockedFunction<
  typeof getCompanyName
>;

const mockOrderHistory = [
  {
    orderId: 123456,
    side: 'BUY' as const,
    orderType: 'NORMAL' as const,
    priceType: 'LIMIT' as const,
    orderPrice: 75000,
    orderQty: 10,
    stockCode: '005930',
    status: 'PENDING' as const,
    orderTime: 1649519654379,
  },
  {
    orderId: 123457,
    side: 'SELL' as const,
    orderType: 'NORMAL' as const,
    priceType: 'MARKET' as const,
    orderPrice: 76000,
    orderQty: 5,
    stockCode: '005930',
    status: 'FILLED' as const,
    execPrice: 75950,
    execQty: 5,
    execTotPrice: 379750,
    orderTime: 1649519654379,
    execTime: 1649519754379,
  },
  {
    orderId: 123458,
    side: 'BUY' as const,
    orderType: 'NORMAL' as const,
    priceType: 'LIMIT' as const,
    orderPrice: 74000,
    orderQty: 20,
    stockCode: '000660',
    status: 'CANCELLED' as const,
    orderTime: 1649519654379,
  },
];

describe('OrderHistory', () => {
  const mockRefetch = jest.fn();
  const mockCancelOrder = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();

    mockGetCompanyName.mockImplementation((stockCode: string) => {
      const companyNames: Record<string, string> = {
        '005930': '삼성전자',
        '000660': 'SK하이닉스',
      };
      return companyNames[stockCode] || stockCode;
    });

    mockUseOrderHistory.mockReturnValue({
      data: mockOrderHistory,
      isLoading: false,
      error: null,
      refetch: mockRefetch,
    });

    mockUseCancelOrder.mockReturnValue({
      cancelOrder: mockCancelOrder,
      isLoading: false,
      error: null,
    });
  });

  it('주문 내역을 올바르게 렌더링한다', () => {
    render(<OrderHistory stockCode="005930" />);

    expect(screen.getAllByText('삼성전자')).toHaveLength(2); // 두 개의 삼성전자 주문
    expect(screen.getAllByText('005930')).toHaveLength(2);
    expect(screen.getAllByText('매수').length).toBeGreaterThan(0);
    expect(screen.getByText('매도')).toBeInTheDocument();
    expect(screen.getByText('미체결')).toBeInTheDocument();
    expect(screen.getByText('체결됨')).toBeInTheDocument();
    expect(screen.getByText('취소됨')).toBeInTheDocument();
  });

  it('로딩 상태를 올바르게 표시한다', () => {
    mockUseOrderHistory.mockReturnValue({
      data: [],
      isLoading: true,
      error: null,
      refetch: mockRefetch,
    });

    render(<OrderHistory />);

    expect(screen.getByText('로딩 중...')).toBeInTheDocument();
  });

  it('에러 상태를 올바르게 표시한다', () => {
    const error = new Error('주문 내역 조회 실패');
    mockUseOrderHistory.mockReturnValue({
      data: [],
      isLoading: false,
      error,
      refetch: mockRefetch,
    });

    render(<OrderHistory />);

    expect(
      screen.getByText('오류가 발생했습니다: 주문 내역 조회 실패'),
    ).toBeInTheDocument();
  });

  it('주문 내역이 없을 때 올바른 메시지를 표시한다', () => {
    mockUseOrderHistory.mockReturnValue({
      data: [],
      isLoading: false,
      error: null,
      refetch: mockRefetch,
    });

    render(<OrderHistory />);

    expect(screen.getByText('주문 내역이 없습니다.')).toBeInTheDocument();
  });

  it('미체결 주문에 취소 버튼을 표시한다', () => {
    render(<OrderHistory />);

    const cancelButtons = screen.getAllByText('취소');
    expect(cancelButtons).toHaveLength(1); // PENDING 상태인 주문 1개만
  });

  it('체결된 주문에는 취소 버튼을 표시하지 않는다', () => {
    render(<OrderHistory />);

    const filledOrder = screen.getByText('체결됨').closest('div');
    expect(filledOrder).not.toHaveTextContent('취소');
  });

  it('취소 버튼 클릭 시 주문 취소 함수를 호출한다', async () => {
    mockCancelOrder.mockResolvedValue({
      orderId: 123456,
      side: 'BUY' as const,
      orderType: 'NORMAL' as const,
      priceType: 'LIMIT' as const,
      orderPrice: 75000,
      orderQty: 10,
      stockCode: '005930',
      status: 'CANCELLED' as const,
      orderTime: 1649519654379,
    });

    render(<OrderHistory />);

    const cancelButton = screen.getByText('취소');
    fireEvent.click(cancelButton);

    await waitFor(() => {
      expect(mockCancelOrder).toHaveBeenCalledWith(123456);
      expect(mockRefetch).toHaveBeenCalled();
    });
  });

  it('취소 중일 때 버튼을 비활성화한다', () => {
    mockUseCancelOrder.mockReturnValue({
      cancelOrder: mockCancelOrder,
      isLoading: true,
      error: null,
    });

    render(<OrderHistory />);

    const cancelButton = screen.getByText('취소 중...');
    expect(cancelButton).toBeDisabled();
  });

  it('체결 정보가 있는 주문에 체결 정보를 표시한다', () => {
    render(<OrderHistory />);

    expect(screen.getByText('75,950원')).toBeInTheDocument(); // 체결가
    expect(screen.getAllByText('5주')).toHaveLength(2); // 주문수량과 체결수량
  });

  it('stockCode가 없을 때 전체 주문 내역을 조회한다', () => {
    render(<OrderHistory />);

    expect(mockUseOrderHistory).toHaveBeenCalledWith(undefined);
  });

  it('stockCode가 있을 때 해당 종목의 주문 내역을 조회한다', () => {
    render(<OrderHistory stockCode="005930" />);

    expect(mockUseOrderHistory).toHaveBeenCalledWith('005930');
  });

  it('기업 로고 이미지 로드 실패 시 대체 아이콘을 표시한다', () => {
    render(<OrderHistory />);

    const images = screen.getAllByRole('img');
    images.forEach(img => {
      fireEvent.error(img);
    });

    // 대체 아이콘이 표시되는지 확인 (삼성전자의 '삼' 글자)
    expect(screen.getAllByText('삼')).toHaveLength(2); // 두 개의 삼성전자 주문
  });

  it('시장가 주문일 때 "시장가"로 표시한다', () => {
    render(<OrderHistory />);

    // 시장가 주문(orderId: 123457)에 대해 "시장가" 텍스트가 표시되는지 확인
    expect(screen.getByText('시장가')).toBeInTheDocument();
  });

  it('지정가 주문일 때 실제 주문가를 표시한다', () => {
    render(<OrderHistory />);

    // 지정가 주문들에 대해 실제 주문가가 표시되는지 확인
    expect(screen.getByText('75,000원')).toBeInTheDocument(); // 첫 번째 주문
    expect(screen.getByText('74,000원')).toBeInTheDocument(); // 세 번째 주문
  });
});
