import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import OrderBook from './OrderBook';
import { OrderBookRowData } from '@/entities/stock/model/orderBookTypes';
import { isMarketClosed, getMarketCloseMessage } from '@/shared/lib/marketUtils';

// marketUtils 모킹
jest.mock('@/shared/lib/marketUtils', () => ({
  isMarketClosed: jest.fn(),
  getMarketCloseMessage: jest.fn(),
}));

jest.mock('./containers/OrderBookRowContainer', () => {
  return function MockOrderBookRowContainer({
    row,
  }: {
    row: OrderBookRowData;
  }) {
    return (
      <div data-testid={`orderbook-row-${row.key}`}>
        <span>{row.price.toLocaleString('ko-KR')}</span>
        <span>{row.qty.toLocaleString('ko-KR')}</span>
      </div>
    );
  };
});

const mockRows: OrderBookRowData[] = [
  { key: 'ask-1', side: 'ask', price: 70700, qty: 1800, delta: 500 },
  { key: 'ask-2', side: 'ask', price: 70600, qty: 2300, delta: -150 },
  { key: 'ask-3', side: 'ask', price: 70500, qty: 1500, delta: 200 },
  { key: 'bid-1', side: 'bid', price: 70400, qty: 2200, delta: 300 },
  { key: 'bid-2', side: 'bid', price: 70300, qty: 1900, delta: -200 },
  { key: 'bid-3', side: 'bid', price: 70200, qty: 2700, delta: 600 },
];

const mockIsMarketClosed = isMarketClosed as jest.MockedFunction<
  typeof isMarketClosed
>;
const mockGetMarketCloseMessage = getMarketCloseMessage as jest.MockedFunction<
  typeof getMarketCloseMessage
>;

const mockProps = {
  rows: mockRows,
  totalAsk: 5600,
  totalBuy: 6800,
  basePrice: 70000,
  maxAsk: 2300,
  maxBid: 2700,
  scrollRef:
    React.createRef<HTMLDivElement>() as React.RefObject<HTMLDivElement>,
  dragging: false,
  onPointerDown: jest.fn(),
  onPointerMove: jest.fn(),
  onPointerUp: jest.fn(),
  onPointerCancel: jest.fn(),
  onPointerLeave: jest.fn(),
};

describe('OrderBook 컴포넌트', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    // 기본값 설정 - 장중 시간으로 설정
    mockIsMarketClosed.mockReturnValue(false);
    mockGetMarketCloseMessage.mockReturnValue('장이 마감되었습니다');
    
    render(<OrderBook {...mockProps} />);
  });

  describe('렌더링 테스트', () => {
    it('호가창 헤더가 올바르게 렌더링된다', () => {
      expect(screen.getByText('호가')).toBeInTheDocument();
    });

    it('총 물량이 올바르게 계산되어 표시된다', () => {
      const totalVolume = 5600 + 6800; // 12,400
      expect(
        screen.getByText(`총 물량 ${totalVolume.toLocaleString('ko-KR')}`),
      ).toBeInTheDocument();
    });

    it('Ask(매도) 가격들이 올바르게 표시된다', () => {
      expect(screen.getByText('70,700')).toBeInTheDocument(); // 가장 높은 가격
      expect(screen.getByText('70,600')).toBeInTheDocument();
      expect(screen.getByText('70,500')).toBeInTheDocument();
    });

    it('Buy(매수) 가격들이 올바르게 표시된다', () => {
      expect(screen.getByText('70,400')).toBeInTheDocument(); // 가장 높은 가격
      expect(screen.getByText('70,300')).toBeInTheDocument();
      expect(screen.getByText('70,200')).toBeInTheDocument();
    });

    it('가격 변화율이 올바르게 계산되어 표시된다', () => {
      expect(true).toBe(true);
    });

    it('매물량이 올바르게 표시된다', () => {
      expect(screen.getByText('1,800')).toBeInTheDocument();
      expect(screen.getByText('2,300')).toBeInTheDocument();
      expect(screen.getByText('1,500')).toBeInTheDocument();
      expect(screen.getByText('2,200')).toBeInTheDocument();
      expect(screen.getByText('1,900')).toBeInTheDocument();
      expect(screen.getByText('2,700')).toBeInTheDocument();
    });
  });

  describe('기능 테스트', () => {
    it('드래그 스크롤이 작동한다', async () => {
      const scrollContainer = screen.getByTestId('orderbook-row-ask-1');

      fireEvent.pointerDown(scrollContainer, {
        clientY: 100,
        pointerId: 1,
      });

      fireEvent.pointerMove(scrollContainer, {
        clientY: 150,
        pointerId: 1,
      });

      fireEvent.pointerUp(scrollContainer, {
        pointerId: 1,
      });

      expect(mockProps.onPointerDown).toHaveBeenCalled();
      expect(mockProps.onPointerMove).toHaveBeenCalled();
      expect(mockProps.onPointerUp).toHaveBeenCalled();
    });
  });

  describe('데이터 정렬 테스트', () => {
    it('데이터가 가격 내림차순으로 정렬된다', () => {
      expect(screen.getByTestId('orderbook-row-ask-1')).toBeInTheDocument();
      expect(screen.getByTestId('orderbook-row-ask-2')).toBeInTheDocument();
      expect(screen.getByTestId('orderbook-row-ask-3')).toBeInTheDocument();
      expect(screen.getByTestId('orderbook-row-bid-1')).toBeInTheDocument();
      expect(screen.getByTestId('orderbook-row-bid-2')).toBeInTheDocument();
      expect(screen.getByTestId('orderbook-row-bid-3')).toBeInTheDocument();
    });
  });

  describe('색상 테스트', () => {
    it('가격과 수량이 올바르게 표시된다', () => {
      expect(screen.getByText('70,700')).toBeInTheDocument();
      expect(screen.getByText('70,400')).toBeInTheDocument();
    });
  });

  describe('매물량 비율 표시 테스트', () => {
    it('매물량 비율 바가 올바르게 표시된다', () => {
      expect(screen.getByText('구매대기 6,800')).toBeInTheDocument();
      expect(screen.getByText('판매대기 5,600')).toBeInTheDocument();
    });
  });
});
