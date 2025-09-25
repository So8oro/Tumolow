import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import OrderBookWidget from './index';
import { useOrderBook } from '@/entities/stock/model/orderBookHooks';
import { isMarketClosed, getMarketCloseMessage } from '@/shared/lib/marketUtils';

// Mock useOrderBook 훅
jest.mock('@/entities/stock/model/orderBookHooks');

// Mock marketUtils
jest.mock('@/shared/lib/marketUtils', () => ({
  isMarketClosed: jest.fn(),
  getMarketCloseMessage: jest.fn(),
}));

const mockUseOrderBook = useOrderBook as jest.MockedFunction<
  typeof useOrderBook
>;
const mockIsMarketClosed = isMarketClosed as jest.MockedFunction<
  typeof isMarketClosed
>;
const mockGetMarketCloseMessage = getMarketCloseMessage as jest.MockedFunction<
  typeof getMarketCloseMessage
>;

// Mock OrderBook 컴포넌트
jest.mock('./ui/OrderBook', () => {
  return function MockOrderBook({ rows }: { rows: any[] }) {
    return <div data-testid="orderbook">OrderBook with {rows.length} rows</div>;
  };
});

// Mock OrderBookSkeleton 컴포넌트
jest.mock('./ui/Skeleton', () => {
  return function MockOrderBookSkeleton() {
    return <div data-testid="orderbook-skeleton">Loading...</div>;
  };
});

describe('OrderBookWidget 컴포넌트', () => {
  const mockStockCode = '005930';

  beforeEach(() => {
    jest.clearAllMocks();
    // 기본값 설정 - 장중 시간으로 설정
    mockIsMarketClosed.mockReturnValue(false);
    mockGetMarketCloseMessage.mockReturnValue('장이 마감되었습니다');
  });

  describe('로딩 상태 테스트', () => {
    it('로딩 중일 때 로딩 메시지를 표시한다', () => {
      mockUseOrderBook.mockReturnValue({
        data: null,
        isLoading: true,
        error: null,
      });

      render(<OrderBookWidget stockCode={mockStockCode} />);

      expect(screen.getByText('데이터를 불러오는 중...')).toBeInTheDocument();
      expect(screen.queryByTestId('orderbook')).not.toBeInTheDocument();
    });
  });

  describe('에러 상태 테스트', () => {
    it('에러 발생 시 장중 시간에는 에러 메시지를 표시한다', () => {
      const mockError = new Error('SSE 연결 실패');
      mockUseOrderBook.mockReturnValue({
        data: null,
        isLoading: false,
        error: mockError,
      });

      render(<OrderBookWidget stockCode={mockStockCode} />);

      expect(
        screen.getByText('데이터를 불러오는데 실패했습니다.'),
      ).toBeInTheDocument();
      expect(screen.queryByTestId('orderbook')).not.toBeInTheDocument();
    });

    it('에러 발생 시 장마감 시간에는 장마감 메시지를 표시한다', () => {
      const mockError = new Error('SSE 연결 실패');
      mockUseOrderBook.mockReturnValue({
        data: null,
        isLoading: false,
        error: mockError,
      });

      // 장마감 시간으로 설정
      mockIsMarketClosed.mockReturnValue(true);

      render(<OrderBookWidget stockCode={mockStockCode} />);

      expect(screen.getByText('장이 마감되었습니다')).toBeInTheDocument();
      expect(screen.queryByTestId('orderbook')).not.toBeInTheDocument();
    });
  });

  describe('데이터 로드 성공 테스트', () => {
    it('데이터가 로드되면 OrderBook 컴포넌트를 렌더링한다', () => {
      const mockData = {
        stockCode: mockStockCode,
        baseTime: 1649519654379,
        Ask: { '1': { price: 70500, qty: 1500, delta: 200 } },
        Buy: { '1': { price: 70400, qty: 2200, delta: 300 } },
      };

      mockUseOrderBook.mockReturnValue({
        data: mockData,
        isLoading: false,
        error: null,
      });

      render(<OrderBookWidget stockCode={mockStockCode} />);

      expect(screen.getByTestId('orderbook')).toBeInTheDocument();
      expect(screen.getByText('OrderBook with 2 rows')).toBeInTheDocument();
    });

    it('올바른 stockCode로 useOrderBook 훅을 호출한다', () => {
      mockUseOrderBook.mockReturnValue({
        data: null,
        isLoading: true,
        error: null,
      });

      render(<OrderBookWidget stockCode={mockStockCode} />);

      expect(mockUseOrderBook).toHaveBeenCalledWith(mockStockCode);
      expect(mockUseOrderBook).toHaveBeenCalledTimes(1);
    });
  });

  describe('props 전달 테스트', () => {
    it('다른 stockCode로 렌더링할 수 있다', () => {
      const differentStockCode = '000080';
      const mockData = {
        stockCode: differentStockCode,
        baseTime: 1649519654379,
        Ask: {},
        Buy: {},
      };

      mockUseOrderBook.mockReturnValue({
        data: mockData,
        isLoading: false,
        error: null,
      });

      render(<OrderBookWidget stockCode={differentStockCode} />);

      expect(mockUseOrderBook).toHaveBeenCalledWith(differentStockCode);
      expect(screen.getByText('OrderBook with 0 rows')).toBeInTheDocument();
    });
  });

  describe('상태 변화 테스트', () => {
    it('로딩에서 데이터 로드로 상태가 변화한다', async () => {
      const mockData = {
        stockCode: mockStockCode,
        baseTime: 1649519654379,
        Ask: {},
        Buy: {},
      };

      // 처음에는 로딩 상태
      mockUseOrderBook.mockReturnValue({
        data: null,
        isLoading: true,
        error: null,
      });

      const { rerender } = render(
        <OrderBookWidget stockCode={mockStockCode} />,
      );
      expect(screen.getByText('데이터를 불러오는 중...')).toBeInTheDocument();

      // 데이터 로드 완료
      mockUseOrderBook.mockReturnValue({
        data: mockData,
        isLoading: false,
        error: null,
      });

      rerender(<OrderBookWidget stockCode={mockStockCode} />);

      await waitFor(() => {
        expect(screen.getByTestId('orderbook')).toBeInTheDocument();
        expect(screen.getByText('OrderBook with 0 rows')).toBeInTheDocument();
      });
    });
  });
});
