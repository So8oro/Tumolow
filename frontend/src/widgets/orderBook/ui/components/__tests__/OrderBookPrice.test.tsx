import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';
import OrderBookPrice from '../OrderBookPrice';
import { useOrderStore } from '@/shared/store/orderStore';

// Zustand 스토어 모킹
jest.mock('@/shared/store/orderStore');
const mockUseOrderStore = useOrderStore as jest.MockedFunction<typeof useOrderStore>;

describe('OrderBookPrice', () => {
  const mockSetOrderPrice = jest.fn();
  
  beforeEach(() => {
    mockUseOrderStore.mockReturnValue({
      orderPrice: 0,
      setOrderPrice: mockSetOrderPrice,
      resetOrderPrice: jest.fn(),
    });
    mockSetOrderPrice.mockClear();
  });

  it('가격이 올바르게 렌더링된다', () => {
    render(
      <OrderBookPrice
        side="bid"
        price={80000}
        basePrice={79000}
      />
    );

    expect(screen.getByText('80,000')).toBeInTheDocument();
    expect(screen.getByText('+1.27%')).toBeInTheDocument();
  });

  it('가격을 클릭하면 setOrderPrice가 호출된다', async () => {
    const user = userEvent.setup();
    
    render(
      <OrderBookPrice
        side="ask"
        price={81000}
        basePrice={80000}
      />
    );

    const priceElement = screen.getByText('81,000');
    await user.click(priceElement);

    expect(mockSetOrderPrice).toHaveBeenCalledWith(81000);
  });

  it('호버 효과가 적용된다', () => {
    render(
      <OrderBookPrice
        side="bid"
        price={80000}
        basePrice={79000}
      />
    );

    const priceContainer = screen.getByText('80,000').closest('div');
    expect(priceContainer).toHaveClass('cursor-pointer', 'transition-color');
  });

  it('툴팁이 표시된다', () => {
    render(
      <OrderBookPrice
        side="ask"
        price={81000}
        basePrice={80000}
      />
    );

    const priceContainer = screen.getByText('81,000').closest('div');
    expect(priceContainer).toHaveAttribute('title', '클릭하여 주문 가격으로 설정');
  });

  it('매수/매도에 따라 다른 색상이 적용된다', () => {
    const { rerender } = render(
      <OrderBookPrice
        side="bid"
        price={80000}
        basePrice={79000}
      />
    );

    // 매수 가격 (빨간색)
    let priceElement = screen.getByText('80,000');
    expect(priceElement).toHaveClass('text-[#F04452]');

    // 매도 가격 (파란색)
    rerender(
      <OrderBookPrice
        side="ask"
        price={81000}
        basePrice={80000}
      />
    );

    priceElement = screen.getByText('81,000');
    expect(priceElement).toHaveClass('text-[#3182F6]');
  });
});
