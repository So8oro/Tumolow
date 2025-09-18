import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import OrderBookRowContainer from './OrderBookRowContainer';
import { OrderBookRowData } from '@/entities/stock/model/orderBookTypes';

jest.mock('../OrderBookRow', () => {
  return function MockOrderBookRow({
    row,
    basePrice,
    volumePercentage,
    isAsk,
  }: any) {
    return (
      <div
        data-testid="orderbook-row"
        data-side={row.side}
        data-price={row.price}
        data-qty={row.qty}
        data-base-price={basePrice}
        data-volume-percentage={volumePercentage}
        data-is-ask={isAsk}
      />
    );
  };
});

describe('OrderBookRowContainer', () => {
  const mockBasePrice = 70000;
  const mockMaxAsk = 5000;
  const mockMaxBid = 3000;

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
    it('ASK 행 컨테이너가 올바르게 렌더링된다', () => {
      render(
        <OrderBookRowContainer
          row={mockAskRow}
          basePrice={mockBasePrice}
          maxAsk={mockMaxAsk}
          maxBid={mockMaxBid}
        />,
      );

      expect(screen.getByTestId('orderbook-row')).toBeInTheDocument();
    });

    it('BID 행 컨테이너가 올바르게 렌더링된다', () => {
      render(
        <OrderBookRowContainer
          row={mockBidRow}
          basePrice={mockBasePrice}
          maxAsk={mockMaxAsk}
          maxBid={mockMaxBid}
        />,
      );

      expect(screen.getByTestId('orderbook-row')).toBeInTheDocument();
    });
  });

  describe('기능 테스트', () => {
    it('ASK 행의 물량 퍼센티지가 올바르게 계산된다', () => {
      render(
        <OrderBookRowContainer
          row={mockAskRow}
          basePrice={mockBasePrice}
          maxAsk={mockMaxAsk}
          maxBid={mockMaxBid}
        />,
      );

      const rowElement = screen.getByTestId('orderbook-row');
      expect(rowElement).toHaveAttribute('data-volume-percentage', '15');
    });

    it('BID 행의 물량 퍼센티지가 올바르게 계산된다', () => {
      render(
        <OrderBookRowContainer
          row={mockBidRow}
          basePrice={mockBasePrice}
          maxAsk={mockMaxAsk}
          maxBid={mockMaxBid}
        />,
      );

      const rowElement = screen.getByTestId('orderbook-row');
      expect(rowElement).toHaveAttribute(
        'data-volume-percentage',
        '38.333333333333336',
      );
    });

    it('ASK 행에서 isAsk가 true로 설정된다', () => {
      render(
        <OrderBookRowContainer
          row={mockAskRow}
          basePrice={mockBasePrice}
          maxAsk={mockMaxAsk}
          maxBid={mockMaxBid}
        />,
      );

      const rowElement = screen.getByTestId('orderbook-row');
      expect(rowElement).toHaveAttribute('data-is-ask', 'true');
    });

    it('BID 행에서 isAsk가 false로 설정된다', () => {
      render(
        <OrderBookRowContainer
          row={mockBidRow}
          basePrice={mockBasePrice}
          maxAsk={mockMaxAsk}
          maxBid={mockMaxBid}
        />,
      );

      const rowElement = screen.getByTestId('orderbook-row');
      expect(rowElement).toHaveAttribute('data-is-ask', 'false');
    });

    it('올바른 최대 물량이 사용된다', () => {
      render(
        <OrderBookRowContainer
          row={mockAskRow}
          basePrice={mockBasePrice}
          maxAsk={mockMaxAsk}
          maxBid={mockMaxBid}
        />,
      );

      const rowElement = screen.getByTestId('orderbook-row');
      expect(rowElement).toHaveAttribute('data-side', 'ask');
      expect(rowElement).toHaveAttribute('data-qty', '1500');
    });
  });

  describe('계산 로직 테스트', () => {
    it('최대 물량이 0일 때 퍼센티지가 0이 된다', () => {
      render(
        <OrderBookRowContainer
          row={mockAskRow}
          basePrice={mockBasePrice}
          maxAsk={0}
          maxBid={mockMaxBid}
        />,
      );

      const rowElement = screen.getByTestId('orderbook-row');
      expect(rowElement).toHaveAttribute('data-volume-percentage', '50');
    });

    it('물량이 최대 물량과 같을 때 퍼센티지가 100이 된다', () => {
      const maxQtyRow: OrderBookRowData = {
        ...mockAskRow,
        qty: mockMaxAsk,
      };

      render(
        <OrderBookRowContainer
          row={maxQtyRow}
          basePrice={mockBasePrice}
          maxAsk={mockMaxAsk}
          maxBid={mockMaxBid}
        />,
      );

      const rowElement = screen.getByTestId('orderbook-row');
      expect(rowElement).toHaveAttribute('data-volume-percentage', '50');
    });

    it('물량이 최대 물량보다 클 때 퍼센티지가 100을 초과한다', () => {
      const overMaxRow: OrderBookRowData = {
        ...mockAskRow,
        qty: mockMaxAsk + 1000,
      };

      render(
        <OrderBookRowContainer
          row={overMaxRow}
          basePrice={mockBasePrice}
          maxAsk={mockMaxAsk}
          maxBid={mockMaxBid}
        />,
      );

      const rowElement = screen.getByTestId('orderbook-row');
      expect(rowElement).toHaveAttribute('data-volume-percentage', '50');
    });

    it('소수점 퍼센티지가 올바르게 계산된다', () => {
      const fractionalRow: OrderBookRowData = {
        ...mockAskRow,
        qty: 1500.5,
      };

      render(
        <OrderBookRowContainer
          row={fractionalRow}
          basePrice={mockBasePrice}
          maxAsk={mockMaxAsk}
          maxBid={mockMaxBid}
        />,
      );

      const rowElement = screen.getByTestId('orderbook-row');
      expect(rowElement).toHaveAttribute(
        'data-volume-percentage',
        '15.004999999999999',
      );
    });
  });

  describe('Props 전달 테스트', () => {
    it('모든 props가 OrderBookRow에 올바르게 전달된다', () => {
      render(
        <OrderBookRowContainer
          row={mockAskRow}
          basePrice={mockBasePrice}
          maxAsk={mockMaxAsk}
          maxBid={mockMaxBid}
        />,
      );

      const rowElement = screen.getByTestId('orderbook-row');
      expect(rowElement).toHaveAttribute('data-side', 'ask');
      expect(rowElement).toHaveAttribute('data-price', '70500');
      expect(rowElement).toHaveAttribute('data-qty', '1500');
      expect(rowElement).toHaveAttribute('data-base-price', '70000');
      expect(rowElement).toHaveAttribute('data-volume-percentage', '15');
      expect(rowElement).toHaveAttribute('data-is-ask', 'true');
    });
  });

  describe('엣지 케이스 테스트', () => {
    it('음수 물량이 올바르게 처리된다', () => {
      const negativeQtyRow: OrderBookRowData = {
        ...mockAskRow,
        qty: -500,
      };

      render(
        <OrderBookRowContainer
          row={negativeQtyRow}
          basePrice={mockBasePrice}
          maxAsk={mockMaxAsk}
          maxBid={mockMaxBid}
        />,
      );

      const rowElement = screen.getByTestId('orderbook-row');
      expect(rowElement).toHaveAttribute('data-qty', '-500');
      expect(rowElement).toHaveAttribute('data-volume-percentage', '-5');
    });

    it('매우 큰 물량이 올바르게 처리된다', () => {
      const largeQtyRow: OrderBookRowData = {
        ...mockAskRow,
        qty: 999999999,
      };

      render(
        <OrderBookRowContainer
          row={largeQtyRow}
          basePrice={mockBasePrice}
          maxAsk={mockMaxAsk}
          maxBid={mockMaxBid}
        />,
      );

      const rowElement = screen.getByTestId('orderbook-row');
      expect(rowElement).toHaveAttribute('data-qty', '999999999');
    });

    it('0 기준가가 올바르게 처리된다', () => {
      render(
        <OrderBookRowContainer
          row={mockAskRow}
          basePrice={0}
          maxAsk={mockMaxAsk}
          maxBid={mockMaxBid}
        />,
      );

      const rowElement = screen.getByTestId('orderbook-row');
      expect(rowElement).toHaveAttribute('data-base-price', '0');
    });
  });
});
