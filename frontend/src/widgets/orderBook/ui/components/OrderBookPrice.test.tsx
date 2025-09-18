import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import OrderBookPrice from './OrderBookPrice';

describe('OrderBookPrice', () => {
  const mockBasePrice = 70000;

  describe('렌더링 테스트', () => {
    it('ASK 가격이 올바르게 렌더링된다', () => {
      render(
        <OrderBookPrice side="ask" price={70500} basePrice={mockBasePrice} />,
      );

      expect(screen.getByText('70,500')).toBeInTheDocument();
      expect(screen.getByText('+0.71%')).toBeInTheDocument();
    });

    it('BID 가격이 올바르게 렌더링된다', () => {
      render(
        <OrderBookPrice side="bid" price={69500} basePrice={mockBasePrice} />,
      );

      expect(screen.getByText('69,500')).toBeInTheDocument();
      expect(screen.getByText('-0.71%')).toBeInTheDocument();
    });

    it('기준가와 동일한 가격일 때 0.00%로 표시된다', () => {
      render(
        <OrderBookPrice side="ask" price={70000} basePrice={mockBasePrice} />,
      );

      expect(screen.getByText('70,000')).toBeInTheDocument();
      expect(screen.getByText(/0\.00/)).toBeInTheDocument();
    });
  });

  describe('기능 테스트', () => {
    it('ASK 가격이 기준가보다 높을 때 상승률을 표시한다', () => {
      render(
        <OrderBookPrice side="ask" price={71000} basePrice={mockBasePrice} />,
      );

      expect(screen.getByText('+1.43%')).toBeInTheDocument();
    });

    it('BID 가격이 기준가보다 낮을 때 하락률을 표시한다', () => {
      render(
        <OrderBookPrice side="bid" price={69000} basePrice={mockBasePrice} />,
      );

      expect(screen.getByText('-1.43%')).toBeInTheDocument();
    });

    it('가격이 천 단위로 포맷팅되어 표시된다', () => {
      render(
        <OrderBookPrice side="ask" price={1234567} basePrice={mockBasePrice} />,
      );

      expect(screen.getByText('1,234,567')).toBeInTheDocument();
    });

    it('소수점 둘째 자리까지 변화율이 표시된다', () => {
      render(
        <OrderBookPrice side="ask" price={70001} basePrice={mockBasePrice} />,
      );

      expect(screen.getByText('+0.00%')).toBeInTheDocument();
    });
  });

  describe('스타일링 테스트', () => {
    it('가격과 변화율이 세로로 정렬되어 표시된다', () => {
      const { container } = render(
        <OrderBookPrice side="ask" price={70500} basePrice={mockBasePrice} />,
      );

      const flexContainer = container.querySelector(
        '.flex.flex-col.items-center',
      );
      expect(flexContainer).toBeInTheDocument();
    });
  });
});
