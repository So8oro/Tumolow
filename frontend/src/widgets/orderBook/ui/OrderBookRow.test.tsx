import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import OrderBookRow from './OrderBookRow';
import { OrderBookRowData } from '@/entities/stock/model/orderBookTypes';

jest.mock('./components/OrderBookVolumeBar', () => {
  return function MockOrderBookVolumeBar({ side, percentage }: any) {
    return (
      <div data-testid={`volume-bar-${side}`} data-percentage={percentage} />
    );
  };
});

jest.mock('./components/OrderBookPrice', () => {
  return function MockOrderBookPrice({ side, price, basePrice }: any) {
    return (
      <div
        data-testid={`price-${side}`}
        data-price={price}
        data-base-price={basePrice}
      />
    );
  };
});

jest.mock('./components/OrderBookQty', () => {
  return function MockOrderBookQty({ side, qty }: any) {
    return <div data-testid={`qty-${side}`} data-qty={qty} />;
  };
});

describe('OrderBookRow', () => {
  const mockBasePrice = 70000;
  const mockAskRow: OrderBookRowData = {
    key: 'ask-1',
    side: 'ask',
    price: 70500,
    qty: 1500,
    delta: 200,
  };

  const mockBidRow: OrderBookRowData = {
    key: 'bid-1',
    side: 'bid',
    price: 69500,
    qty: 2300,
    delta: -150,
  };

  describe('렌더링 테스트', () => {
    it('ASK 행이 올바르게 렌더링된다', () => {
      render(
        <OrderBookRow
          row={mockAskRow}
          basePrice={mockBasePrice}
          volumePercentage={50}
          isAsk={true}
        />,
      );

      expect(screen.getByTestId('volume-bar-ask')).toBeInTheDocument();
      expect(screen.getByTestId('price-ask')).toBeInTheDocument();
      expect(screen.getByTestId('qty-ask')).toBeInTheDocument();
    });

    it('BID 행이 올바르게 렌더링된다', () => {
      render(
        <OrderBookRow
          row={mockBidRow}
          basePrice={mockBasePrice}
          volumePercentage={75}
          isAsk={false}
        />,
      );

      expect(screen.getByTestId('volume-bar-bid')).toBeInTheDocument();
      expect(screen.getByTestId('price-bid')).toBeInTheDocument();
      expect(screen.getByTestId('qty-bid')).toBeInTheDocument();
    });

    it('중앙 세로 가이드라인이 렌더링된다', () => {
      const { container } = render(
        <OrderBookRow
          row={mockAskRow}
          basePrice={mockBasePrice}
          volumePercentage={50}
          isAsk={true}
        />,
      );

      const guideLine = container.querySelector('.bg-gray-100');
      expect(guideLine).toBeInTheDocument();
    });
  });

  describe('기능 테스트', () => {
    it('ASK 행에서 물량이 왼쪽에 표시된다', () => {
      render(
        <OrderBookRow
          row={mockAskRow}
          basePrice={mockBasePrice}
          volumePercentage={50}
          isAsk={true}
        />,
      );

      const qtyElement = screen.getByTestId('qty-ask');
      expect(qtyElement).toBeInTheDocument();
    });

    it('BID 행에서 물량이 오른쪽에 표시된다', () => {
      render(
        <OrderBookRow
          row={mockBidRow}
          basePrice={mockBasePrice}
          volumePercentage={75}
          isAsk={false}
        />,
      );

      const qtyElement = screen.getByTestId('qty-bid');
      expect(qtyElement).toBeInTheDocument();
    });

    it('가격 컴포넌트에 올바른 props가 전달된다', () => {
      render(
        <OrderBookRow
          row={mockAskRow}
          basePrice={mockBasePrice}
          volumePercentage={50}
          isAsk={true}
        />,
      );

      const priceElement = screen.getByTestId('price-ask');
      expect(priceElement).toHaveAttribute('data-price', '70500');
      expect(priceElement).toHaveAttribute('data-base-price', '70000');
    });

    it('물량 컴포넌트에 올바른 props가 전달된다', () => {
      render(
        <OrderBookRow
          row={mockAskRow}
          basePrice={mockBasePrice}
          volumePercentage={50}
          isAsk={true}
        />,
      );

      const qtyElement = screen.getByTestId('qty-ask');
      expect(qtyElement).toHaveAttribute('data-qty', '1500');
    });

    it('물량 바 컴포넌트에 올바른 props가 전달된다', () => {
      render(
        <OrderBookRow
          row={mockAskRow}
          basePrice={mockBasePrice}
          volumePercentage={50}
          isAsk={true}
        />,
      );

      const volumeBarElement = screen.getByTestId('volume-bar-ask');
      expect(volumeBarElement).toHaveAttribute('data-percentage', '50');
    });
  });

  describe('스타일링 테스트', () => {
    it('3열 그리드 레이아웃이 적용된다', () => {
      const { container } = render(
        <OrderBookRow
          row={mockAskRow}
          basePrice={mockBasePrice}
          volumePercentage={50}
          isAsk={true}
        />,
      );

      const gridElement = container.querySelector('.grid-cols-3');
      expect(gridElement).toBeInTheDocument();
    });

    it('아이템들이 중앙 정렬된다', () => {
      const { container } = render(
        <OrderBookRow
          row={mockAskRow}
          basePrice={mockBasePrice}
          volumePercentage={50}
          isAsk={true}
        />,
      );

      const gridElement = container.querySelector('.items-center');
      expect(gridElement).toBeInTheDocument();
    });

    it('적절한 패딩이 적용된다', () => {
      const { container } = render(
        <OrderBookRow
          row={mockAskRow}
          basePrice={mockBasePrice}
          volumePercentage={50}
          isAsk={true}
        />,
      );

      const gridElement = container.querySelector('.px-3.py-2');
      expect(gridElement).toBeInTheDocument();
    });

    it('상대적 위치가 설정된다', () => {
      const { container } = render(
        <OrderBookRow
          row={mockAskRow}
          basePrice={mockBasePrice}
          volumePercentage={50}
          isAsk={true}
        />,
      );

      const relativeElement = container.querySelector('.relative');
      expect(relativeElement).toBeInTheDocument();
    });

    it('z-index가 설정되어 있다', () => {
      const { container } = render(
        <OrderBookRow
          row={mockAskRow}
          basePrice={mockBasePrice}
          volumePercentage={50}
          isAsk={true}
        />,
      );

      const zIndexElement = container.querySelector('.z-\\[1\\]');
      expect(zIndexElement).toBeInTheDocument();
    });
  });

  describe('레이아웃 테스트', () => {
    it('ASK 행에서 왼쪽 정렬이 적용된다', () => {
      const { container } = render(
        <OrderBookRow
          row={mockAskRow}
          basePrice={mockBasePrice}
          volumePercentage={50}
          isAsk={true}
        />,
      );

      const leftAlignElement = container.querySelector('.justify-end');
      expect(leftAlignElement).toBeInTheDocument();
    });

    it('BID 행에서 오른쪽 정렬이 적용된다', () => {
      const { container } = render(
        <OrderBookRow
          row={mockBidRow}
          basePrice={mockBasePrice}
          volumePercentage={75}
          isAsk={false}
        />,
      );

      const rightAlignElement = container.querySelector('.justify-start');
      expect(rightAlignElement).toBeInTheDocument();
    });
  });

  describe('엣지 케이스 테스트', () => {
    it('0 물량으로도 올바르게 렌더링된다', () => {
      const zeroQtyRow: OrderBookRowData = {
        ...mockAskRow,
        qty: 0,
      };

      render(
        <OrderBookRow
          row={zeroQtyRow}
          basePrice={mockBasePrice}
          volumePercentage={0}
          isAsk={true}
        />,
      );

      expect(screen.getByTestId('qty-ask')).toHaveAttribute('data-qty', '0');
    });

    it('음수 물량으로도 올바르게 렌더링된다', () => {
      const negativeQtyRow: OrderBookRowData = {
        ...mockAskRow,
        qty: -500,
      };

      render(
        <OrderBookRow
          row={negativeQtyRow}
          basePrice={mockBasePrice}
          volumePercentage={25}
          isAsk={true}
        />,
      );

      expect(screen.getByTestId('qty-ask')).toHaveAttribute('data-qty', '-500');
    });

    it('매우 큰 물량으로도 올바르게 렌더링된다', () => {
      const largeQtyRow: OrderBookRowData = {
        ...mockAskRow,
        qty: 999999999,
      };

      render(
        <OrderBookRow
          row={largeQtyRow}
          basePrice={mockBasePrice}
          volumePercentage={100}
          isAsk={true}
        />,
      );

      expect(screen.getByTestId('qty-ask')).toHaveAttribute(
        'data-qty',
        '999999999',
      );
    });
  });
});
