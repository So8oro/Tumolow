import React from 'react';
import { ORDER_BOOK_COLORS } from '@/shared/lib/orderBookConstants';
import { formatNumber, calculateChangeRate } from '@/shared/lib/orderBookUtils';
import { OrderBookPriceProps } from '@/entities/stock/model/orderBookTypes';
import { useOrderStore } from '@/shared/store/orderStore';

/**
 * 호가창 가격 표시 컴포넌트 (순수 UI)
 */
const OrderBookPrice: React.FC<OrderBookPriceProps> = ({
  side,
  price,
  basePrice,
}) => {
  const palette =
    side === 'ask' ? ORDER_BOOK_COLORS.ASK : ORDER_BOOK_COLORS.BID;
  const { diffRate, sign } = calculateChangeRate(price, basePrice);
  const { setOrderPrice } = useOrderStore();

  const handlePriceClick = (e: React.MouseEvent) => {
    e.stopPropagation(); // 이벤트 전파 중단
    setOrderPrice(price);
  };

  return (
    <div
      className="transition-color flex cursor-pointer flex-col items-center rounded-md px-2 py-1"
      onClick={handlePriceClick}
      onMouseDown={e => e.stopPropagation()}
      onPointerDown={e => e.stopPropagation()}
      title="클릭하여 주문 가격으로 설정"
      style={{ pointerEvents: 'auto' }}
    >
      <span className={`text-sm font-bold ${palette.text}`}>
        {formatNumber(price)}
      </span>
      <span className="text-[11px] font-medium text-gray-400">
        {sign}
        {diffRate.toFixed(2)}%
      </span>
    </div>
  );
};

export default OrderBookPrice;
