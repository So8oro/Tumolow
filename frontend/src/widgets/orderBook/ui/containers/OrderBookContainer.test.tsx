import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import OrderBookContainer from './OrderBookContainer';
import { useOrderBook } from '@/entities/stock/model/orderBookHooks';
import { isMarketClosed, getMarketCloseMessage } from '@/shared/lib/marketUtils';

// Mock useOrderBook hook
jest.mock('@/entities/stock/model/orderBookHooks', () => ({
  useOrderBook: jest.fn(),
}));

// Mock marketUtils
jest.mock('@/shared/lib/marketUtils', () => ({
  isMarketClosed: jest.fn(),
  getMarketCloseMessage: jest.fn(),
}));

// Mock OrderBook 컴포넌트
jest.mock('../OrderBook', () => {
  return function MockOrderBook({
    rows,
    totalAsk,
    totalBuy,
    basePrice,
    maxAsk,
    maxBid,
  }: {
    rows: any[];
    totalAsk: number;
    totalBuy: number;
    basePrice: number;
    maxAsk: number;
    maxBid: number;
  }) {
    const askRows = rows.filter(row => row.side === 'ask');
    const bidRows = rows.filter(row => row.side === 'bid');
    
    return (
      <div data-testid="orderbook-component">
        <div data-testid="ask-rows-count">{askRows?.length || 0}</div>
        <div data-testid="bid-rows-count">{bidRows?.length || 0}</div>
        <div data-testid="base-price">{basePrice}</div>
        <div data-testid="max-ask">{maxAsk}</div>
        <div data-testid="max-bid">{maxBid}</div>
        <div data-testid="total-ask">{totalAsk}</div>
        <div data-testid="total-buy">{totalBuy}</div>
      </div>
    );
  };
});

const mockUseOrderBook = useOrderBook as jest.MockedFunction<
  typeof useOrderBook
>;

const mockIsMarketClosed = isMarketClosed as jest.MockedFunction<
  typeof isMarketClosed
>;
const mockGetMarketCloseMessage = getMarketCloseMessage as jest.MockedFunction<
  typeof getMarketCloseMessage
>;

describe('OrderBookContainer', () => {
  const mockOrderBookData = {
    stockCode: 'A005930',
    baseTime: 1640995200000,
    Ask: {
      '70500': { price: 70500, qty: 1500, delta: 200 },
      '70600': { price: 70600, qty: 2000, delta: 100 },
    },
    Buy: {
      '69500': { price: 69500, qty: 2300, delta: -150 },
      '69400': { price: 69400, qty: 1800, delta: -200 },
    },
  };

  beforeEach(() => {
    jest.clearAllMocks();
    // 기본값 설정
    mockIsMarketClosed.mockReturnValue(false);
    mockGetMarketCloseMessage.mockReturnValue('장이 마감되었습니다');
  });

  it('기본 렌더링이 올바르게 동작한다', () => {
    mockUseOrderBook.mockReturnValue({
      data: mockOrderBookData,
      isLoading: false,
      error: null,
    });

    render(<OrderBookContainer stockCode="A005930" />);

    expect(screen.getByTestId('orderbook-component')).toBeInTheDocument();
    expect(screen.getByTestId('ask-rows-count')).toHaveTextContent('2');
    expect(screen.getByTestId('bid-rows-count')).toHaveTextContent('2');
  });

  it('로딩 상태일 때 장중 시간에는 로딩 메시지를 표시한다', () => {
    mockUseOrderBook.mockReturnValue({
      data: null,
      isLoading: true,
      error: null,
    });

    render(<OrderBookContainer stockCode="A005930" />);

    expect(screen.getByText('데이터를 불러오는 중...')).toBeInTheDocument();
    expect(screen.queryByTestId('orderbook-component')).not.toBeInTheDocument();
  });

  it('로딩 상태일 때 장마감 시간에는 장마감 메시지를 표시한다', () => {
    mockUseOrderBook.mockReturnValue({
      data: null,
      isLoading: true,
      error: null,
    });

    // 장마감 시간으로 설정
    mockIsMarketClosed.mockReturnValue(true);

    render(<OrderBookContainer stockCode="A005930" />);

    expect(screen.getByText('호가 정보')).toBeInTheDocument();
    expect(screen.getByText('장이 마감되었습니다')).toBeInTheDocument();
    expect(screen.queryByTestId('orderbook-component')).not.toBeInTheDocument();
  });

  it('에러 상태일 때 장중 시간에는 에러 메시지를 표시한다', () => {
    const mockError = new Error('API Error');
    mockUseOrderBook.mockReturnValue({
      data: null,
      isLoading: false,
      error: mockError,
    });
    mockIsMarketClosed.mockReturnValue(false); // 장중 시간

    render(<OrderBookContainer stockCode="A005930" />);

    expect(screen.getByText('호가 정보')).toBeInTheDocument();
    expect(screen.getByText('데이터를 불러오는데 실패했습니다.')).toBeInTheDocument();
    expect(screen.queryByTestId('orderbook-component')).not.toBeInTheDocument();
  });

  it('에러 상태일 때 장마감 시간에는 장마감 메시지를 표시한다', () => {
    const mockError = new Error('API Error');
    mockUseOrderBook.mockReturnValue({
      data: null,
      isLoading: false,
      error: mockError,
    });
    mockIsMarketClosed.mockReturnValue(true); // 장마감 시간
    mockGetMarketCloseMessage.mockReturnValue('장이 마감되었습니다');

    render(<OrderBookContainer stockCode="A005930" />);

    expect(screen.getByText('호가 정보')).toBeInTheDocument();
    expect(screen.getByText('장이 마감되었습니다')).toBeInTheDocument();
    expect(screen.getByText('다음 거래일 오전 9시에 다시 시작됩니다')).toBeInTheDocument();
    expect(screen.queryByText('데이터를 불러오는데 실패했습니다.')).not.toBeInTheDocument();
    expect(screen.queryByTestId('orderbook-component')).not.toBeInTheDocument();
  });

  it('데이터가 없을 때 올바르게 처리한다', () => {
    mockUseOrderBook.mockReturnValue({
      data: null,
      isLoading: false,
      error: null,
    });

    render(<OrderBookContainer stockCode="A005930" />);

    expect(screen.getByText('호가 정보')).toBeInTheDocument();
    expect(screen.getByText('데이터가 없습니다.')).toBeInTheDocument();
    expect(screen.queryByTestId('orderbook-component')).not.toBeInTheDocument();
  });

  it('useOrderBook 훅이 올바른 매개변수로 호출된다', () => {
    mockUseOrderBook.mockReturnValue({
      data: mockOrderBookData,
      isLoading: false,
      error: null,
    });

    render(<OrderBookContainer stockCode="A005930" />);

    expect(mockUseOrderBook).toHaveBeenCalledWith('A005930');
  });

  it('에러 상태일 때 장중 시간에는 올바른 스타일이 적용된다', () => {
    const mockError = new Error('API Error');
    mockUseOrderBook.mockReturnValue({
      data: null,
      isLoading: false,
      error: mockError,
    });
    mockIsMarketClosed.mockReturnValue(false); // 장중 시간

    const { container } = render(
      <OrderBookContainer stockCode="A005930" />,
    );

    const errorText = container.querySelector('.text-red-500');
    expect(errorText).toBeInTheDocument();
    expect(errorText).toHaveTextContent('데이터를 불러오는데 실패했습니다.');
  });

  it('에러 상태일 때 장마감 시간에는 올바른 스타일이 적용된다', () => {
    const mockError = new Error('API Error');
    mockUseOrderBook.mockReturnValue({
      data: null,
      isLoading: false,
      error: mockError,
    });
    mockIsMarketClosed.mockReturnValue(true); // 장마감 시간

    const { container } = render(
      <OrderBookContainer stockCode="A005930" />,
    );

    // 장마감 메시지 스타일 확인
    const marketCloseIcon = container.querySelector('.text-2xl');
    expect(marketCloseIcon).toBeInTheDocument();
    expect(marketCloseIcon).toHaveTextContent('🔒');

    const marketCloseText = container.querySelector('.text-lg.font-semibold.text-gray-600');
    expect(marketCloseText).toBeInTheDocument();
    expect(marketCloseText).toHaveTextContent('장이 마감되었습니다');
  });

  it('marketUtils 함수들이 올바르게 호출된다', () => {
    const mockError = new Error('API Error');
    mockUseOrderBook.mockReturnValue({
      data: null,
      isLoading: false,
      error: mockError,
    });
    mockIsMarketClosed.mockReturnValue(true);

    render(<OrderBookContainer stockCode="A005930" />);

    expect(mockIsMarketClosed).toHaveBeenCalled();
    expect(mockGetMarketCloseMessage).toHaveBeenCalled();
  });
});
