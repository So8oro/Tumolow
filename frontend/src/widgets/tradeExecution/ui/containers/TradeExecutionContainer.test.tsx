import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import TradeExecutionContainer from './TradeExecutionContainer';
import { useTradeExecution } from '@/entities/tradeExecution/model/hooks';

// Mock useTradeExecution hook
jest.mock('@/entities/tradeExecution/model/hooks', () => ({
  useTradeExecution: jest.fn(),
}));

// Mock TradeExecution 컴포넌트
jest.mock('../TradeExecution', () => {
  return function MockTradeExecution({
    executions,
    isLoading,
    basePrice,
    className,
    maxHeight,
  }: {
    executions: any[];
    isLoading: boolean;
    basePrice: number;
    className: string;
    maxHeight?: string;
  }) {
    return (
      <div data-testid="trade-execution-component">
        <div data-testid="executions-count">{executions?.length || 0}</div>
        <div data-testid="is-loading">{isLoading.toString()}</div>
        <div data-testid="base-price">{basePrice}</div>
        <div data-testid="className">{className}</div>
        <div data-testid="maxHeight">{maxHeight || 'undefined'}</div>
      </div>
    );
  };
});

const mockUseTradeExecution = useTradeExecution as jest.MockedFunction<
  typeof useTradeExecution
>;

describe('TradeExecutionContainer', () => {
  const mockExecutions = [
    {
      execId: 1,
      orderId: 1001,
      stockCode: 'A005930',
      execPrice: 81000,
      execQty: 100,
      execTotPrice: 8100000,
      execTime: 1640995200000,
    },
  ];

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('기본 렌더링이 올바르게 동작한다', () => {
    mockUseTradeExecution.mockReturnValue({
      data: mockExecutions,
      isLoading: false,
      error: null,
    });

    render(<TradeExecutionContainer stockCode="A005930" />);

    expect(screen.getByTestId('trade-execution-component')).toBeInTheDocument();
    expect(screen.getByTestId('executions-count')).toHaveTextContent('1');
    expect(screen.getByTestId('is-loading')).toHaveTextContent('false');
    expect(screen.getByTestId('base-price')).toHaveTextContent('80000');
  });

  it('로딩 상태일 때 올바르게 처리한다', () => {
    mockUseTradeExecution.mockReturnValue({
      data: [],
      isLoading: true,
      error: null,
    });

    render(<TradeExecutionContainer stockCode="A005930" />);

    expect(screen.getByTestId('trade-execution-component')).toBeInTheDocument();
    expect(screen.getByTestId('is-loading')).toHaveTextContent('true');
  });

  it('에러 상태일 때 에러 메시지를 표시한다', () => {
    const mockError = new Error('API Error');
    mockUseTradeExecution.mockReturnValue({
      data: [],
      isLoading: false,
      error: mockError,
    });

    render(<TradeExecutionContainer stockCode="A005930" />);

    expect(screen.getByText('실시간 체결 정보')).toBeInTheDocument();
    expect(
      screen.getByText('체결 정보를 불러올 수 없습니다.'),
    ).toBeInTheDocument();
    expect(
      screen.queryByTestId('trade-execution-component'),
    ).not.toBeInTheDocument();
  });

  it('커스텀 기본 가격이 올바르게 전달된다', () => {
    mockUseTradeExecution.mockReturnValue({
      data: mockExecutions,
      isLoading: false,
      error: null,
    });

    const customBasePrice = 90000;
    render(
      <TradeExecutionContainer
        stockCode="A005930"
        basePrice={customBasePrice}
      />,
    );

    expect(screen.getByTestId('base-price')).toHaveTextContent(
      customBasePrice.toString(),
    );
  });

  it('커스텀 클래스명이 올바르게 전달된다', () => {
    mockUseTradeExecution.mockReturnValue({
      data: mockExecutions,
      isLoading: false,
      error: null,
    });

    const customClassName = 'custom-container-class';
    render(
      <TradeExecutionContainer
        stockCode="A005930"
        className={customClassName}
      />,
    );

    expect(screen.getByTestId('className')).toHaveTextContent(customClassName);
  });

  it('커스텀 최대 높이가 올바르게 전달된다', () => {
    mockUseTradeExecution.mockReturnValue({
      data: mockExecutions,
      isLoading: false,
      error: null,
    });

    const customMaxHeight = 'max-h-96';
    render(
      <TradeExecutionContainer
        stockCode="A005930"
        maxHeight={customMaxHeight}
      />,
    );

    expect(screen.getByTestId('maxHeight')).toHaveTextContent(customMaxHeight);
  });

  it('빈 체결 데이터를 올바르게 처리한다', () => {
    mockUseTradeExecution.mockReturnValue({
      data: [],
      isLoading: false,
      error: null,
    });

    render(<TradeExecutionContainer stockCode="A005930" />);

    expect(screen.getByTestId('executions-count')).toHaveTextContent('0');
  });

  it('빈 체결 데이터를 올바르게 처리한다', () => {
    mockUseTradeExecution.mockReturnValue({
      data: [],
      isLoading: false,
      error: null,
    });

    render(<TradeExecutionContainer stockCode="A005930" />);

    expect(screen.getByTestId('executions-count')).toHaveTextContent('0');
  });

  it('useTradeExecution 훅이 올바른 매개변수로 호출된다', () => {
    mockUseTradeExecution.mockReturnValue({
      data: mockExecutions,
      isLoading: false,
      error: null,
    });

    render(<TradeExecutionContainer stockCode="A005930" />);

    expect(mockUseTradeExecution).toHaveBeenCalledWith('A005930');
  });

  it('에러 상태일 때 올바른 스타일이 적용된다', () => {
    const mockError = new Error('API Error');
    mockUseTradeExecution.mockReturnValue({
      data: [],
      isLoading: false,
      error: mockError,
    });

    const { container } = render(
      <TradeExecutionContainer stockCode="A005930" />,
    );

    const errorContainer = container.querySelector(
      '.flex.h-64.items-center.justify-center.bg-red-50',
    );
    expect(errorContainer).toBeInTheDocument();

    const errorText = container.querySelector('.text-sm.text-red-500');
    expect(errorText).toBeInTheDocument();
  });

  it('에러 상태일 때 헤더가 올바르게 표시된다', () => {
    const mockError = new Error('API Error');
    mockUseTradeExecution.mockReturnValue({
      data: [],
      isLoading: false,
      error: mockError,
    });

    render(<TradeExecutionContainer stockCode="A005930" />);

    const header = screen.getByText('실시간 체결 정보');
    expect(header).toBeInTheDocument();
    expect(header).toHaveClass('text-[15px]', 'font-semibold', 'text-gray-900');
  });

  it('기본 props가 올바르게 설정된다', () => {
    mockUseTradeExecution.mockReturnValue({
      data: mockExecutions,
      isLoading: false,
      error: null,
    });

    render(<TradeExecutionContainer stockCode="A005930" />);

    expect(screen.getByTestId('base-price')).toHaveTextContent('80000'); // 기본값
    expect(screen.getByTestId('className')).toHaveTextContent(''); // 기본값
    expect(screen.getByTestId('maxHeight')).toHaveTextContent('undefined'); // 기본값
  });
});
