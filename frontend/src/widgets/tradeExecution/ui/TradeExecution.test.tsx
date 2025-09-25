import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import TradeExecution from './TradeExecution';
import { TradeExecution as TradeExecutionType } from '@/entities/tradeExecution/model/types';
import { isMarketClosed, getMarketCloseMessage } from '@/shared/lib/marketUtils';

// Mock marketUtils
jest.mock('@/shared/lib/marketUtils', () => ({
  isMarketClosed: jest.fn(),
  getMarketCloseMessage: jest.fn(),
}));

// Mock TradeExecutionTable 컴포넌트
jest.mock('./TradeExecutionTable', () => {
  return function MockTradeExecutionTable({
    executions,
    isLoading,
    basePrice,
  }: {
    executions: TradeExecutionType[];
    isLoading: boolean;
    basePrice: number;
  }) {
    return (
      <div data-testid="trade-execution-table">
        <div data-testid="executions-count">{executions?.length || 0}</div>
        <div data-testid="is-loading">{isLoading.toString()}</div>
        <div data-testid="base-price">{basePrice}</div>
      </div>
    );
  };
});

const mockIsMarketClosed = isMarketClosed as jest.MockedFunction<
  typeof isMarketClosed
>;
const mockGetMarketCloseMessage = getMarketCloseMessage as jest.MockedFunction<
  typeof getMarketCloseMessage
>;

describe('TradeExecution', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    // 기본값 설정 - 장중 시간으로 설정
    mockIsMarketClosed.mockReturnValue(false);
    mockGetMarketCloseMessage.mockReturnValue('장이 마감되었습니다');
  });

  const mockExecutions: TradeExecutionType[] = [
    {
      stockCode: 'A005930',
      price: 81000,
      high: 82000,
      low: 80000,
      open: 80500,
      standard: 80000,
      change: 1000,
      changeRate: 1.25,
      volume: 100,
      amount: 8100000,
      baseTime: 1640995200000, // 2022-01-01 00:00:00
    },
    {
      stockCode: 'A005930',
      price: 82000,
      high: 83000,
      low: 81000,
      open: 81500,
      standard: 81000,
      change: 1000,
      changeRate: 1.23,
      volume: 200,
      amount: 16400000,
      baseTime: 1640995260000, // 2022-01-01 00:01:00
    },
  ];

  it('기본 렌더링이 올바르게 동작한다', () => {
    render(<TradeExecution executions={mockExecutions} />);

    expect(screen.getByText('실시간 체결 정보')).toBeInTheDocument();
    expect(screen.getByTestId('trade-execution-table')).toBeInTheDocument();
  });

  it('체결 데이터가 올바르게 전달된다', () => {
    render(<TradeExecution executions={mockExecutions} />);

    expect(screen.getByTestId('executions-count')).toHaveTextContent('2');
    expect(screen.getByTestId('is-loading')).toHaveTextContent('false');
    expect(screen.getByTestId('base-price')).toHaveTextContent('80000');
  });

  it('로딩 상태가 올바르게 전달된다', () => {
    render(<TradeExecution executions={mockExecutions} isLoading={true} />);

    expect(screen.getByTestId('is-loading')).toHaveTextContent('true');
  });

  it('기본 가격이 올바르게 전달된다', () => {
    const customBasePrice = 90000;
    render(
      <TradeExecution
        executions={mockExecutions}
        basePrice={customBasePrice}
      />,
    );

    expect(screen.getByTestId('base-price')).toHaveTextContent(
      customBasePrice.toString(),
    );
  });

  it('커스텀 클래스명이 적용된다', () => {
    const customClassName = 'custom-class';
    const { container } = render(
      <TradeExecution
        executions={mockExecutions}
        className={customClassName}
      />,
    );

    expect(container.firstChild).toHaveClass(customClassName);
  });

  it('커스텀 최대 높이가 적용된다', () => {
    const customMaxHeight = 'max-h-96';
    const { container } = render(
      <TradeExecution
        executions={mockExecutions}
        maxHeight={customMaxHeight}
      />,
    );

    expect(container.firstChild).toHaveStyle({ maxHeight: customMaxHeight });
  });

  it('빈 체결 데이터 배열을 처리한다', () => {
    render(<TradeExecution executions={[]} />);

    expect(screen.getByTestId('executions-count')).toHaveTextContent('0');
  });

  it('undefined 체결 데이터를 처리한다', () => {
    render(<TradeExecution executions={undefined as any} />);

    expect(screen.getByTestId('executions-count')).toHaveTextContent('0');
  });

  it('헤더 텍스트가 올바르게 표시된다', () => {
    render(<TradeExecution executions={mockExecutions} />);

    const header = screen.getByText('실시간 체결 정보');
    expect(header).toBeInTheDocument();
    expect(header).toHaveClass('text-[15px]', 'font-semibold', 'text-gray-900');
  });

  it('컨테이너 스타일이 올바르게 적용된다', () => {
    const { container } = render(
      <TradeExecution executions={mockExecutions} />,
    );
    const mainContainer = container.firstChild as HTMLElement;

    expect(mainContainer).toHaveClass(
      'flex',
      'h-full',
      'flex-col',
      'overflow-hidden',
      'rounded-xl',
      'border',
      'border-gray-300',
      'bg-white',
      'shadow-sm',
    );
  });
});
