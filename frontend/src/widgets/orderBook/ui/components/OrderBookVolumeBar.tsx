import React from 'react';
import { ORDER_BOOK_COLORS, ORDER_BOOK_CONFIG } from '@/shared/lib/orderBookConstants';
import { OrderBookVolumeBarProps } from '@/entities/stock/model/orderBookTypes';

/**
 * 호가창 물량 바 컴포넌트 (순수 UI)
 */
const OrderBookVolumeBar: React.FC<OrderBookVolumeBarProps> = ({
  side,
  percentage,
  className = '',
}) => {
  const palette = side === 'ask' ? ORDER_BOOK_COLORS.ASK : ORDER_BOOK_COLORS.BID;
  const isAsk = side === 'ask';

  const positionClass = isAsk
    ? 'absolute top-1 right-1/2 bottom-1'
    : 'absolute top-1 bottom-1 left-1/2';

  const roundedClass = isAsk ? 'rounded-l-lg' : 'rounded-r-lg';

  return (
    <div
      className={[
        positionClass,
        `transition-[width] ${ORDER_BOOK_CONFIG.TRANSITION_DURATION} ${ORDER_BOOK_CONFIG.TRANSITION_EASING}`,
        palette.bgSoft,
        roundedClass,
        className,
      ].join(' ')}
      style={{ width: `${percentage}%` }}
      aria-hidden
    />
  );
};

export default OrderBookVolumeBar;
