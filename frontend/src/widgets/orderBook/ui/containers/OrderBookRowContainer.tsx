import React from 'react';
import OrderBookRow from '../OrderBookRow';
import { OrderBookRowData } from '@/entities/stock/model/orderBookTypes';
import { calculateVolumePercentage } from '@/shared/lib/orderBookUtils';

interface OrderBookRowContainerProps {
  row: OrderBookRowData;
  basePrice: number;
  maxAsk: number;
  maxBid: number;
}

/**
 * OrderBookRow 컨테이너 컴포넌트
 * 비즈니스 로직을 처리하고 순수 UI 컴포넌트에 props 주입
 */
const OrderBookRowContainer: React.FC<OrderBookRowContainerProps> = ({
  row,
  basePrice,
  maxAsk,
  maxBid,
}) => {
  const isAsk = row.side === 'ask';
  const maxQty = isAsk ? maxAsk : maxBid;
  const volumePercentage = calculateVolumePercentage(row.qty, maxQty);

  return (
    <OrderBookRow
      row={row}
      basePrice={basePrice}
      volumePercentage={volumePercentage}
      isAsk={isAsk}
    />
  );
};

export default OrderBookRowContainer;
