import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import OrderContainer from './OrderContainer';
import OrderForm from './OrderForm';
import OrderHistory from './OrderHistory';

// 하위 컴포넌트들 모킹
jest.mock('./OrderForm', () => {
  return function MockOrderForm({
    stockCode,
    currentPrice,
    onOrderSuccess,
    className,
  }: any) {
    return (
      <div data-testid="order-form" className={className}>
        <div>OrderForm - {stockCode}</div>
        <div>Current Price: {currentPrice}</div>
        <button onClick={() => onOrderSuccess?.({ orderId: 123 })}>
          Test Order Success
        </button>
      </div>
    );
  };
});

jest.mock('./OrderHistory', () => {
  return function MockOrderHistory({ stockCode, className }: any) {
    return (
      <div data-testid="order-history" className={className}>
        <div>OrderHistory - {stockCode}</div>
      </div>
    );
  };
});

describe('OrderContainer', () => {
  const defaultProps = {
    stockCode: '005930',
    currentPrice: 75000,
    onOrderSuccess: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('기본적으로 주문하기 탭이 활성화되어 있다', () => {
    render(<OrderContainer {...defaultProps} />);

    expect(screen.getByText('주문하기')).toHaveClass('text-[#F04452]');
    expect(screen.getByText('주문내역')).not.toHaveClass('text-[#F04452]');
    expect(screen.getByTestId('order-form')).toBeInTheDocument();
    expect(screen.queryByTestId('order-history')).not.toBeInTheDocument();
  });

  it('주문내역 탭을 클릭하면 주문내역 컴포넌트가 표시된다', () => {
    render(<OrderContainer {...defaultProps} />);

    const historyTab = screen.getByText('주문내역');
    fireEvent.click(historyTab);

    expect(screen.getByText('주문내역')).toHaveClass('text-[#F04452]');
    expect(screen.getByText('주문하기')).not.toHaveClass('text-[#F04452]');
    expect(screen.getByTestId('order-history')).toBeInTheDocument();
    expect(screen.queryByTestId('order-form')).not.toBeInTheDocument();
  });

  it('주문하기 탭을 다시 클릭하면 주문하기 컴포넌트가 표시된다', () => {
    render(<OrderContainer {...defaultProps} />);

    // 주문내역 탭 클릭
    fireEvent.click(screen.getByText('주문내역'));
    expect(screen.getByTestId('order-history')).toBeInTheDocument();

    // 주문하기 탭 클릭
    fireEvent.click(screen.getByText('주문하기'));
    expect(screen.getByTestId('order-form')).toBeInTheDocument();
    expect(screen.queryByTestId('order-history')).not.toBeInTheDocument();
  });

  it('props를 하위 컴포넌트에 올바르게 전달한다', () => {
    render(<OrderContainer {...defaultProps} />);

    expect(screen.getByText('OrderForm - 005930')).toBeInTheDocument();
    expect(screen.getByText('Current Price: 75000')).toBeInTheDocument();

    // 주문내역 탭으로 전환
    fireEvent.click(screen.getByText('주문내역'));
    expect(screen.getByText('OrderHistory - 005930')).toBeInTheDocument();
  });

  it('onOrderSuccess 콜백이 올바르게 전달된다', () => {
    const mockOnOrderSuccess = jest.fn();
    render(
      <OrderContainer {...defaultProps} onOrderSuccess={mockOnOrderSuccess} />,
    );

    const testButton = screen.getByText('Test Order Success');
    fireEvent.click(testButton);

    expect(mockOnOrderSuccess).toHaveBeenCalledWith({ orderId: 123 });
  });

  it('className이 올바르게 적용된다', () => {
    const customClassName = 'custom-class';
    render(<OrderContainer {...defaultProps} className={customClassName} />);

    const container = screen.getByText('주문하기').closest('div')
      ?.parentElement?.parentElement;
    expect(container).toHaveClass(customClassName);
  });

  it('탭 스타일이 올바르게 적용된다', () => {
    render(<OrderContainer {...defaultProps} />);

    const orderTab = screen.getByText('주문하기');
    const historyTab = screen.getByText('주문내역');

    // 활성 탭 스타일
    expect(orderTab).toHaveClass(
      'text-[#F04452]',
      'border-b-2',
      'border-[#F04452]',
      'bg-red-50',
    );

    // 비활성 탭 스타일
    expect(historyTab).toHaveClass(
      'text-gray-500',
      'hover:text-gray-700',
      'hover:bg-gray-50',
    );
  });

  it('탭 호버 효과가 올바르게 적용된다', () => {
    render(<OrderContainer {...defaultProps} />);

    const historyTab = screen.getByText('주문내역');
    expect(historyTab).toHaveClass('hover:text-gray-700', 'hover:bg-gray-50');
  });

  it('하위 컴포넌트에 올바른 className을 전달한다', () => {
    render(<OrderContainer {...defaultProps} />);

    const orderForm = screen.getByTestId('order-form');
    expect(orderForm).toHaveClass('border-0', 'shadow-none');

    // 주문내역 탭으로 전환
    fireEvent.click(screen.getByText('주문내역'));
    const orderHistory = screen.getByTestId('order-history');
    expect(orderHistory).toHaveClass('border-0', 'shadow-none');
  });
});
