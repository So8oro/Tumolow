import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import OrderBookQty from './OrderBookQty';

describe('OrderBookQty', () => {
  describe('렌더링 테스트', () => {
    it('ASK 물량이 올바르게 렌더링된다', () => {
      render(<OrderBookQty side="ask" qty={1500} />);

      expect(screen.getByText('1,500')).toBeInTheDocument();
    });

    it('BID 물량이 올바르게 렌더링된다', () => {
      render(<OrderBookQty side="bid" qty={2300} />);

      expect(screen.getByText('2,300')).toBeInTheDocument();
    });

    it('0 물량이 올바르게 렌더링된다', () => {
      render(<OrderBookQty side="ask" qty={0} />);

      expect(screen.getByText('0')).toBeInTheDocument();
    });

    it('큰 수량이 천 단위로 포맷팅되어 표시된다', () => {
      render(<OrderBookQty side="ask" qty={1234567} />);

      expect(screen.getByText('1,234,567')).toBeInTheDocument();
    });
  });

  describe('기능 테스트', () => {
    it('물량이 천 단위로 포맷팅되어 표시된다', () => {
      render(<OrderBookQty side="ask" qty={15000} />);

      expect(screen.getByText('15,000')).toBeInTheDocument();
    });

    it('소수점이 있는 물량이 올바르게 표시된다', () => {
      render(<OrderBookQty side="ask" qty={1500.5} />);

      expect(screen.getByText('1,500.5')).toBeInTheDocument();
    });

    it('음수 물량이 올바르게 표시된다', () => {
      render(<OrderBookQty side="ask" qty={-500} />);

      expect(screen.getByText('-500')).toBeInTheDocument();
    });
  });

  describe('스타일링 테스트', () => {
    it('물량이 굵은 글씨로 표시된다', () => {
      const { container } = render(<OrderBookQty side="ask" qty={1500} />);

      const qtyElement = container.querySelector('.font-semibold');
      expect(qtyElement).toBeInTheDocument();
    });

    it('물량이 적절한 크기로 표시된다', () => {
      const { container } = render(<OrderBookQty side="ask" qty={1500} />);

      const qtyElement = container.querySelector('.text-sm');
      expect(qtyElement).toBeInTheDocument();
    });
  });

  describe('엣지 케이스 테스트', () => {
    it('매우 큰 수량이 올바르게 표시된다', () => {
      render(<OrderBookQty side="ask" qty={999999999} />);

      expect(screen.getByText('999,999,999')).toBeInTheDocument();
    });

    it('매우 작은 수량이 올바르게 표시된다', () => {
      render(<OrderBookQty side="ask" qty={0.01} />);

      expect(screen.getByText('0.01')).toBeInTheDocument();
    });
  });
});
