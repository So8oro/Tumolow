import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import TradeExecutionContainer from './TradeExecutionContainer';
import { useTradeExecutionSubscription } from '@/entities/tradeExecution/model/useTradeExecutionSubscription';
import { isMarketClosed, getMarketCloseMessage } from '@/shared/lib/marketUtils';

// Mock useTradeExecutionSubscription hook
jest.mock('@/entities/tradeExecution/model/useTradeExecutionSubscription', () => ({
  useTradeExecutionSubscription: jest.fn(),
}));

// Mock useTradeExecutionSSEProvider hook
jest.mock('@/entities/tradeExecution/model/useTradeExecutionSSEProvider', () => ({
  useTradeExecutionSSEProvider: jest.fn(),
}));

// Mock marketUtils
jest.mock('@/shared/lib/marketUtils', () => ({
  isMarketClosed: jest.fn(),
  getMarketCloseMessage: jest.fn(),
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

const mockUseTradeExecutionSubscription = useTradeExecutionSubscription as jest.MockedFunction<
  typeof useTradeExecutionSubscription
>;

const mockIsMarketClosed = isMarketClosed as jest.MockedFunction<
  typeof isMarketClosed
>;
const mockGetMarketCloseMessage = getMarketCloseMessage as jest.MockedFunction<
  typeof getMarketCloseMessage
>;

describe('TradeExecutionContainer', () => {
const mockExecutions = [
  {
    stockCode: 'A005930',
    price: 81000,
    high: 82000,
    low: 80000,
    open: 80500,
    standard: 80000,
    change: 1000,
    changeRate: 1.25,
    volume: 1000000,
    amount: 81000000000,
    baseTime: 1640995200000,
  },
];

  beforeEach(() => {
    jest.clearAllMocks();
    // 기본값 설정
    mockIsMarketClosed.mockReturnValue(false);
    mockGetMarketCloseMessage.mockReturnValue('장이 마감되었습니다');
  });

  it('기본 렌더링이 올바르게 동작한다', () => {
    mockUseTradeExecutionSubscription.mockReturnValue({
      executions: mockExecutions,
      isLoading: false,
      error: null,
      isConnected: true,
    });

    render(<TradeExecutionContainer stockCode="A005930" />);

    expect(screen.getByTestId('trade-execution-component')).toBeInTheDocument();
    expect(screen.getByTestId('executions-count')).toHaveTextContent('1');
    expect(screen.getByTestId('is-loading')).toHaveTextContent('false');
    expect(screen.getByTestId('base-price')).toHaveTextContent('80000');
  });

  it('로딩 상태일 때 장중 시간에는 로딩 메시지를 표시한다', () => {
    mockUseTradeExecutionSubscription.mockReturnValue({
      executions: [],
      isLoading: true,
      error: null,
      isConnected: true,
    });

    render(<TradeExecutionContainer stockCode="A005930" />);

    expect(screen.getByText('체결 정보를 불러오는 중...')).toBeInTheDocument();
    expect(screen.queryByTestId('trade-execution-component')).not.toBeInTheDocument();
  });

  it('로딩 상태일 때 장마감 시간에는 장마감 메시지를 표시한다', () => {
    mockUseTradeExecutionSubscription.mockReturnValue({
      executions: [],
      isLoading: true,
      error: null,
      isConnected: true,
    });

    // 장마감 시간으로 설정
    mockIsMarketClosed.mockReturnValue(true);

    render(<TradeExecutionContainer stockCode="A005930" />);

    expect(screen.getByText('장이 마감되었습니다')).toBeInTheDocument();
    expect(screen.queryByTestId('trade-execution-component')).not.toBeInTheDocument();
  });

  it('에러 상태일 때 장중 시간에는 에러 메시지를 표시한다', () => {
    const mockError = new Error('API Error');
    mockUseTradeExecutionSubscription.mockReturnValue({
      executions: [],
      isLoading: false,
      error: mockError,
      isConnected: false,
    });
    mockIsMarketClosed.mockReturnValue(false); // 장중 시간

    render(<TradeExecutionContainer stockCode="A005930" />);

    expect(screen.getByText('실시간 체결 정보')).toBeInTheDocument();
    expect(
      screen.getByText('체결 정보를 불러올 수 없습니다.'),
    ).toBeInTheDocument();
    expect(
      screen.queryByTestId('trade-execution-component'),
    ).not.toBeInTheDocument();
  });

  it('에러 상태일 때 장마감 시간에는 장마감 메시지를 표시한다', () => {
    const mockError = new Error('API Error');
    mockUseTradeExecutionSubscription.mockReturnValue({
      executions: [],
      isLoading: false,
      error: mockError,
      isConnected: false,
    });
    mockIsMarketClosed.mockReturnValue(true); // 장마감 시간
    mockGetMarketCloseMessage.mockReturnValue('장이 마감되었습니다');

    render(<TradeExecutionContainer stockCode="A005930" />);

    expect(screen.getByText('실시간 체결 정보')).toBeInTheDocument();
    expect(screen.getByText('장이 마감되었습니다')).toBeInTheDocument();
    expect(screen.getByText('다음 거래일 오전 9시에 다시 시작됩니다')).toBeInTheDocument();
    expect(
      screen.queryByText('체결 정보를 불러올 수 없습니다.'),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByTestId('trade-execution-component'),
    ).not.toBeInTheDocument();
  });

  it('커스텀 기본 가격이 올바르게 전달된다', () => {
    mockUseTradeExecutionSubscription.mockReturnValue({
      executions: mockExecutions,
      isLoading: false,
      error: null,
      isConnected: true,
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
    mockUseTradeExecutionSubscription.mockReturnValue({
      executions: mockExecutions,
      isLoading: false,
      error: null,
      isConnected: true,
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
    mockUseTradeExecutionSubscription.mockReturnValue({
      executions: mockExecutions,
      isLoading: false,
      error: null,
      isConnected: true,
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
    mockUseTradeExecutionSubscription.mockReturnValue({
      executions: [],
      isLoading: false,
      error: null,
      isConnected: true,
    });

    render(<TradeExecutionContainer stockCode="A005930" />);

    expect(screen.getByTestId('executions-count')).toHaveTextContent('0');
  });

  it('빈 체결 데이터를 올바르게 처리한다', () => {
    mockUseTradeExecutionSubscription.mockReturnValue({
      executions: [],
      isLoading: false,
      error: null,
      isConnected: true,
    });

    render(<TradeExecutionContainer stockCode="A005930" />);

    expect(screen.getByTestId('executions-count')).toHaveTextContent('0');
  });

  it('useTradeExecution 훅이 올바른 매개변수로 호출된다', () => {
    mockUseTradeExecutionSubscription.mockReturnValue({
      executions: mockExecutions,
      isLoading: false,
      error: null,
      isConnected: true,
    });

    render(<TradeExecutionContainer stockCode="A005930" />);

    expect(mockUseTradeExecutionSubscription).toHaveBeenCalledWith('A005930');
  });

  it('에러 상태일 때 장중 시간에는 올바른 스타일이 적용된다', () => {
    const mockError = new Error('API Error');
    mockUseTradeExecutionSubscription.mockReturnValue({
      executions: [],
      isLoading: false,
      error: mockError,
      isConnected: false,
    });
    mockIsMarketClosed.mockReturnValue(false); // 장중 시간

    const { container } = render(
      <TradeExecutionContainer stockCode="A005930" />,
    );

    const errorText = container.querySelector('.bg-red-50.text-sm.text-red-500');
    expect(errorText).toBeInTheDocument();
    expect(errorText).toHaveTextContent('체결 정보를 불러올 수 없습니다.');
  });

  it('에러 상태일 때 장마감 시간에는 올바른 스타일이 적용된다', () => {
    const mockError = new Error('API Error');
    mockUseTradeExecutionSubscription.mockReturnValue({
      executions: [],
      isLoading: false,
      error: mockError,
      isConnected: false,
    });
    mockIsMarketClosed.mockReturnValue(true); // 장마감 시간

    const { container } = render(
      <TradeExecutionContainer stockCode="A005930" />,
    );

    // 장마감 메시지 스타일 확인
    const marketCloseIcon = container.querySelector('.text-2xl');
    expect(marketCloseIcon).toBeInTheDocument();
    expect(marketCloseIcon).toHaveTextContent('🔒');

    const marketCloseText = container.querySelector('.text-lg.font-semibold.text-gray-600');
    expect(marketCloseText).toBeInTheDocument();
    expect(marketCloseText).toHaveTextContent('장이 마감되었습니다');
  });

  it('에러 상태일 때 헤더가 올바르게 표시된다', () => {
    const mockError = new Error('API Error');
    mockUseTradeExecutionSubscription.mockReturnValue({
      executions: [],
      isLoading: false,
      error: mockError,
      isConnected: false,
    });

    render(<TradeExecutionContainer stockCode="A005930" />);

    const header = screen.getByText('실시간 체결 정보');
    expect(header).toBeInTheDocument();
    expect(header).toHaveClass('text-[15px]', 'font-semibold', 'text-gray-900');
  });

  it('기본 props가 올바르게 설정된다', () => {
    mockUseTradeExecutionSubscription.mockReturnValue({
      executions: mockExecutions,
      isLoading: false,
      error: null,
      isConnected: true,
    });

    render(<TradeExecutionContainer stockCode="A005930" />);

    expect(screen.getByTestId('base-price')).toHaveTextContent('80000'); // 기본값
    expect(screen.getByTestId('className')).toHaveTextContent(''); // 기본값
    expect(screen.getByTestId('maxHeight')).toHaveTextContent('undefined'); // 기본값
  });
});
