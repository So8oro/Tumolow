import React from 'react';
import OrderBookVolumeBar from './components/OrderBookVolumeBar';
import OrderBookPrice from './components/OrderBookPrice';
import OrderBookQty from './components/OrderBookQty';
import { OrderBookRowData } from '@/entities/stock/model/orderBookTypes';

interface OrderBookRowProps {
  row: OrderBookRowData;
  basePrice: number;
  volumePercentage: number;
  isAsk: boolean;
}

/**
 * 호가창 개별 행 컴포넌트 (순수 UI)
 * 모든 비즈니스 로직은 컨테이너에서 처리됨
 */
const OrderBookRow: React.FC<OrderBookRowProps> = ({
  row,
  basePrice,
  volumePercentage,
  isAsk,
}) => {
  return (
    <div className="relative">
      {/* 중앙 세로 가이드 */}
      <div className="pointer-events-none absolute top-0 left-1/2 h-full w-px -translate-x-1/2 bg-gray-100" />

      {/* 물량 바 */}
      <OrderBookVolumeBar side={row.side} percentage={volumePercentage} />

      {/* 내용: 좌(ASK 수량) - 중앙(가격) - 우(BID 수량) */}
      <div className="relative z-[1] grid grid-cols-3 items-center px-3 py-2">
        <div className="flex justify-end">
          {isAsk && <OrderBookQty side={row.side} qty={row.qty} />}
        </div>
        <div>
          <OrderBookPrice
            side={row.side}
            price={row.price}
            basePrice={basePrice}
          />
        </div>
        <div className="flex justify-start">
          {!isAsk && <OrderBookQty side={row.side} qty={row.qty} />}
        </div>
      </div>
    </div>
  );
};

export default OrderBookRow;
