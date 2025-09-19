import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import TradeExecutionContent from './TradeExecutionContent';
import { TradeExecution } from '@/entities/tradeExecution/model/types';

// Mock TradeExecutionRow 컴포넌트
jest.mock('./TradeExecutionRow', () => {
  return function MockTradeExecutionRow({
    execution,
    basePrice,
  }: {
    execution: TradeExecution;
    basePrice: number;
  }) {
    return (
      <div data-testid={`trade-execution-row-${execution.execId}`}>
        <div data-testid="execution-price">{execution.execPrice}</div>
        <div data-testid="base-price">{basePrice}</div>
      </div>
    );
  };
});

// Mock TradeExecutionHeader 컴포넌트
jest.mock('./TradeExecutionHeader', () => {
  return function MockTradeExecutionHeader() {
    return <div data-testid="trade-execution-header">Header</div>;
  };
});

describe('TradeExecutionContent', () => {
  const mockExecutions: TradeExecution[] = [
    {
      execId: 1,
      orderId: 1001,
      stockCode: 'A005930',
      execPrice: 81000,
      execQty: 100,
      execTotPrice: 8100000,
      execTime: 1640995200000,
    },
    {
      execId: 2,
      orderId: 1002,
      stockCode: 'A005930',
      execPrice: 82000,
      execQty: 200,
      execTotPrice: 16400000,
      execTime: 1640995260000,
    },
  ];

  it('기본 렌더링이 올바르게 동작한다', () => {
    render(<TradeExecutionContent executions={mockExecutions} />);

    expect(screen.getByTestId('trade-execution-header')).toBeInTheDocument();
    expect(screen.getByTestId('trade-execution-row-1')).toBeInTheDocument();
    expect(screen.getByTestId('trade-execution-row-2')).toBeInTheDocument();
  });

  it('로딩 상태일 때 로딩 메시지를 표시한다', () => {
    render(
      <TradeExecutionContent executions={mockExecutions} isLoading={true} />,
    );

    expect(screen.getByText('체결 정보를 불러오는 중...')).toBeInTheDocument();
    expect(
      screen.queryByTestId('trade-execution-header'),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByTestId('trade-execution-row-1'),
    ).not.toBeInTheDocument();
  });

  it('빈 체결 데이터일 때 빈 상태 메시지를 표시한다', () => {
    render(<TradeExecutionContent executions={[]} />);

    expect(screen.getByText('체결 정보가 없습니다.')).toBeInTheDocument();
    expect(
      screen.queryByTestId('trade-execution-header'),
    ).not.toBeInTheDocument();
  });

  it('undefined 체결 데이터일 때 빈 상태 메시지를 표시한다', () => {
    render(<TradeExecutionContent executions={undefined as any} />);

    expect(screen.getByText('체결 정보가 없습니다.')).toBeInTheDocument();
    expect(
      screen.queryByTestId('trade-execution-header'),
    ).not.toBeInTheDocument();
  });

  it('기본 가격이 올바르게 전달된다', () => {
    const customBasePrice = 90000;
    render(
      <TradeExecutionContent
        executions={mockExecutions}
        basePrice={customBasePrice}
      />,
    );

    const basePriceElements = screen.getAllByTestId('base-price');
    basePriceElements.forEach(element => {
      expect(element).toHaveTextContent(customBasePrice.toString());
    });
  });

  it('기본 가격이 제공되지 않았을 때 기본값을 사용한다', () => {
    render(<TradeExecutionContent executions={mockExecutions} />);

    const basePriceElements = screen.getAllByTestId('base-price');
    basePriceElements.forEach(element => {
      expect(element).toHaveTextContent('80000'); // 기본값
    });
  });

  it('체결 데이터가 올바르게 전달된다', () => {
    render(<TradeExecutionContent executions={mockExecutions} />);

    const executionPrices = screen.getAllByTestId('execution-price');
    expect(executionPrices[0]).toHaveTextContent('81000');
    expect(executionPrices[1]).toHaveTextContent('82000');
  });

  it('여러 체결 데이터가 올바르게 렌더링된다', () => {
    render(<TradeExecutionContent executions={mockExecutions} />);

    expect(screen.getByTestId('trade-execution-row-1')).toBeInTheDocument();
    expect(screen.getByTestId('trade-execution-row-2')).toBeInTheDocument();
  });

  it('로딩 상태일 때 올바른 스타일이 적용된다', () => {
    const { container } = render(
      <TradeExecutionContent executions={mockExecutions} isLoading={true} />,
    );

    const loadingContainer = container.querySelector(
      '.flex.h-full.min-h-0.items-center.justify-center.bg-gray-50',
    );
    expect(loadingContainer).toBeInTheDocument();
  });

  it('빈 상태일 때 올바른 스타일이 적용된다', () => {
    const { container } = render(<TradeExecutionContent executions={[]} />);

    const emptyContainer = container.querySelector(
      '.flex.h-full.min-h-0.items-center.justify-center',
    );
    expect(emptyContainer).toBeInTheDocument();
  });

  it('정상 상태일 때 올바른 레이아웃 구조를 가진다', () => {
    const { container } = render(
      <TradeExecutionContent executions={mockExecutions} />,
    );

    // 메인 컨테이너
    const mainContainer = container.querySelector(
      '.flex.h-full.min-h-0.flex-col',
    );
    expect(mainContainer).toBeInTheDocument();

    // 스크롤 컨테이너
    const scrollContainer = container.querySelector(
      '.mx-auto.h-full.max-w-\\[520px\\].overflow-y-auto.px-2.py-1',
    );
    expect(scrollContainer).toBeInTheDocument();

    // 구분선 컨테이너
    const dividerContainer = container.querySelector(
      '.divide-y.divide-gray-100',
    );
    expect(dividerContainer).toBeInTheDocument();
  });

  it('마지막 체결 항목에 올바른 클래스가 적용된다', () => {
    const { container } = render(
      <TradeExecutionContent executions={mockExecutions} />,
    );

    const lastItem = container.querySelector('.mb-0');
    expect(lastItem).toBeInTheDocument();
  });

  it('각 체결 항목에 고유한 키가 설정된다', () => {
    const { container } = render(
      <TradeExecutionContent executions={mockExecutions} />,
    );

    const row1 = container.querySelector(
      '[data-testid="trade-execution-row-1"]',
    );
    const row2 = container.querySelector(
      '[data-testid="trade-execution-row-2"]',
    );

    expect(row1).toBeInTheDocument();
    expect(row2).toBeInTheDocument();
  });
});
