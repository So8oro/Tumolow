import React from 'react';
import { ORDER_BOOK_COLORS } from '@/shared/lib/orderBookConstants';
import { formatNumber, calculateChangeRate } from '@/shared/lib/orderBookUtils';
import { OrderBookPriceProps } from '@/entities/stock/model/orderBookTypes';

/**
 * 호가창 가격 표시 컴포넌트 (순수 UI)
 */
const OrderBookPrice: React.FC<OrderBookPriceProps> = ({
  side,
  price,
  basePrice,
}) => {
  const palette = side === 'ask' ? ORDER_BOOK_COLORS.ASK : ORDER_BOOK_COLORS.BID;
  const { diffRate, sign } = calculateChangeRate(price, basePrice);

  return (
    <div className="flex flex-col items-center">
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
