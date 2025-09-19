import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import TradeExecutionRow from './TradeExecutionRow';
import { TradeExecution } from '@/entities/tradeExecution/model/types';

describe('TradeExecutionRow', () => {
  const mockExecution: TradeExecution = {
    execId: 1,
    orderId: 1001,
    stockCode: 'A005930',
    execPrice: 81000,
    execQty: 100,
    execTotPrice: 8100000,
    execTime: 1640995200000, // 2022-01-01 00:00:00
  };

  const basePrice = 80000;

  it('기본 렌더링이 올바르게 동작한다', () => {
    render(
      <TradeExecutionRow execution={mockExecution} basePrice={basePrice} />,
    );

    expect(screen.getByText('81,000원')).toBeInTheDocument();
    expect(screen.getByText('100')).toBeInTheDocument();
    expect(screen.getByText('+1.25%')).toBeInTheDocument();
    // 시간은 타임존에 따라 다를 수 있으므로 패턴으로 검증
    expect(screen.getByText(/\d{2}:\d{2}/)).toBeInTheDocument();
  });

  it('상승 가격일 때 빨간색으로 표시된다', () => {
    const risingExecution = { ...mockExecution, execPrice: 82000 };
    render(
      <TradeExecutionRow execution={risingExecution} basePrice={basePrice} />,
    );

    const priceElement = screen.getByText('82,000원');
    expect(priceElement).toHaveClass('text-red-600');

    const rateElement = screen.getByText('+2.50%');
    expect(rateElement).toHaveClass('text-red-600');
  });

  it('하락 가격일 때 파란색으로 표시된다', () => {
    const fallingExecution = { ...mockExecution, execPrice: 79000 };
    render(
      <TradeExecutionRow execution={fallingExecution} basePrice={basePrice} />,
    );

    const priceElement = screen.getByText('79,000원');
    expect(priceElement).toHaveClass('text-blue-600');

    const rateElement = screen.getByText('-1.25%');
    expect(rateElement).toHaveClass('text-blue-600');
  });

  it('기본 가격과 같을 때 회색으로 표시된다', () => {
    const sameExecution = { ...mockExecution, execPrice: basePrice };
    render(
      <TradeExecutionRow execution={sameExecution} basePrice={basePrice} />,
    );

    const priceElement = screen.getByText('80,000원');
    expect(priceElement).toHaveClass('text-gray-900');

    const rateElement = screen.getByText('0.00%');
    expect(rateElement).toHaveClass('text-gray-500');
  });

  it('가격이 올바르게 포맷팅된다', () => {
    const executionWithLargePrice = { ...mockExecution, execPrice: 1234567 };
    render(
      <TradeExecutionRow
        execution={executionWithLargePrice}
        basePrice={basePrice}
      />,
    );

    expect(screen.getByText('1,234,567원')).toBeInTheDocument();
  });

  it('수량이 올바르게 포맷팅된다', () => {
    const executionWithLargeQty = { ...mockExecution, execQty: 1234567 };
    render(
      <TradeExecutionRow
        execution={executionWithLargeQty}
        basePrice={basePrice}
      />,
    );

    expect(screen.getByText('1,234,567')).toBeInTheDocument();
  });

  it('시간이 올바르게 포맷팅된다', () => {
    const executionWithSpecificTime = {
      ...mockExecution,
      execTime: new Date('2022-01-01 14:30:00').getTime(),
    };
    render(
      <TradeExecutionRow
        execution={executionWithSpecificTime}
        basePrice={basePrice}
      />,
    );

    expect(screen.getByText('14:30')).toBeInTheDocument();
  });

  it('등락률이 올바르게 계산된다', () => {
    const execution = { ...mockExecution, execPrice: 84000 }; // +5% 상승
    render(<TradeExecutionRow execution={execution} basePrice={basePrice} />);

    expect(screen.getByText('+5.00%')).toBeInTheDocument();
  });

  it('음수 등락률이 올바르게 표시된다', () => {
    const execution = { ...mockExecution, execPrice: 76000 }; // -5% 하락
    render(<TradeExecutionRow execution={execution} basePrice={basePrice} />);

    expect(screen.getByText('-5.00%')).toBeInTheDocument();
  });

  it('커스텀 클래스명이 적용된다', () => {
    const customClassName = 'custom-row-class';
    const { container } = render(
      <TradeExecutionRow
        execution={mockExecution}
        basePrice={basePrice}
        className={customClassName}
      />,
    );

    expect(container.firstChild).toHaveClass(customClassName);
  });

  it('기본 가격이 제공되지 않았을 때 기본값을 사용한다', () => {
    render(<TradeExecutionRow execution={mockExecution} />);

    // 기본 가격 80000을 사용하여 계산된 등락률
    expect(screen.getByText('+1.25%')).toBeInTheDocument();
  });

  it('모든 컬럼이 올바른 너비를 가진다', () => {
    const { container } = render(
      <TradeExecutionRow execution={mockExecution} basePrice={basePrice} />,
    );

    const priceColumn = container.querySelector('.w-\\[40\\%\\]');
    const qtyColumn = container.querySelector('.w-\\[20\\%\\]');
    const rateColumn = container.querySelector('.w-\\[20\\%\\]');
    const timeColumn = container.querySelector('.w-\\[20\\%\\]');

    expect(priceColumn).toBeInTheDocument();
    expect(qtyColumn).toBeInTheDocument();
    expect(rateColumn).toBeInTheDocument();
    expect(timeColumn).toBeInTheDocument();
  });

  it('호버 효과가 적용된다', () => {
    const { container } = render(
      <TradeExecutionRow execution={mockExecution} basePrice={basePrice} />,
    );

    expect(container.firstChild).toHaveClass('hover:bg-gray-50');
  });
});
