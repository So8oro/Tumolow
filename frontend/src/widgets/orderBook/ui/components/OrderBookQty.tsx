import React from 'react';
import { ORDER_BOOK_COLORS } from '@/shared/lib/orderBookConstants';
import { formatNumber } from '@/shared/lib/orderBookUtils';
import { OrderBookQtyProps } from '@/entities/stock/model/orderBookTypes';

/**
 * 호가창 물량 표시 컴포넌트 (순수 UI)
 */
const OrderBookQty: React.FC<OrderBookQtyProps> = ({ side, qty }) => {
  const palette = side === 'ask' ? ORDER_BOOK_COLORS.ASK : ORDER_BOOK_COLORS.BID;

  return (
    <span className={`text-sm font-semibold ${palette.text}`}>
      {formatNumber(qty)}
    </span>
  );
};

export default OrderBookQty;
