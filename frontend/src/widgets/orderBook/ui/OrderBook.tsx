import React from 'react';
import { Check, X } from 'lucide-react';
import OrderBookRowContainer from './containers/OrderBookRowContainer';
import { OrderBookRowData } from '@/entities/stock/model/orderBookTypes';
import { formatNumber } from '@/shared/lib/orderBookUtils';
import {
  isMarketClosed,
  getMarketCloseMessage,
} from '@/shared/lib/marketUtils';

interface OrderBookProps {
  rows: OrderBookRowData[];
  totalAsk: number;
  totalBuy: number;
  basePrice: number;
  maxAsk: number;
  maxBid: number;
  scrollRef: React.RefObject<HTMLDivElement>;
  dragging: boolean;
  onPointerDown: (e: React.PointerEvent) => void;
  onPointerMove: (e: React.PointerEvent) => void;
  onPointerUp: (e?: React.PointerEvent) => void;
  onPointerCancel: (e?: React.PointerEvent) => void;
  onPointerLeave: () => void;
}

const SectionHeader: React.FC<{ title: string; extra?: React.ReactNode }> = ({
  title,
  extra,
}) => (
  <div className="flex items-center justify-between px-4 py-3">
    <div className="flex items-center gap-3">
      <h3 className="text-[15px] font-semibold text-gray-900">{title}</h3>
      {extra}
    </div>
  </div>
);

const TotalsBar: React.FC<{ buy: number; sell: number }> = ({ buy, sell }) => {
  const total = Math.max(1, buy + sell);
  const buyPct = (buy / total) * 100;
  const sellPct = (sell / total) * 100;

  return (
    <div className="px-4 pt-2 pb-3">
      <div className="relative h-2 w-full overflow-hidden rounded-full bg-gray-100">
        <div
          className="h-full bg-[#E9F2FE]"
          style={{ width: `${buyPct}%` }}
          aria-label="매수 비중"
        />
        <div
          className="absolute top-0 right-0 h-full bg-[#FFE8EA]"
          style={{ width: `${sellPct}%` }}
          aria-label="매도 비중"
        />
      </div>
      <div className="mt-2 flex items-center justify-between text-[12px] font-medium">
        <span className="text-[#3182F6]">판매대기 {formatNumber(sell)}</span>
        <span className="text-gray-400">정규장</span>
        <span className="text-[#F04452]">구매대기 {formatNumber(buy)}</span>
      </div>
    </div>
  );
};

const OrderBook: React.FC<OrderBookProps> = ({
  rows,
  totalAsk,
  totalBuy,
  basePrice,
  maxAsk,
  maxBid,
  scrollRef,
  dragging,
  onPointerDown,
  onPointerMove,
  onPointerUp,
  onPointerCancel,
  onPointerLeave,
}) => {
  const marketClosed = isMarketClosed();
  const marketCloseMessage = getMarketCloseMessage();

  return (
    <div className="flex h-full flex-col overflow-hidden rounded-xl border border-gray-300 bg-white shadow-sm">
      <SectionHeader
        title="호가"
        extra={
          <div className="text-xs text-gray-500">
            총 물량 {formatNumber(totalAsk + totalBuy)}
          </div>
        }
      />

      <div className="flex-1 overflow-hidden border-t border-gray-100">
        {marketClosed ? (
          <div className="flex h-full items-center justify-center">
            <div className="text-center">
              <div className="mb-2 text-2xl">🔒</div>
              <div className="text-lg font-semibold text-gray-600">
                {marketCloseMessage}
              </div>
              <div className="text-sm text-gray-500">
                다음 거래일 오전 9시에 다시 시작됩니다
              </div>
            </div>
          </div>
        ) : (
          <div
            ref={scrollRef}
            className="mx-auto h-full max-w-[520px] cursor-grab overflow-y-auto px-2 py-2 select-none"
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerCancel}
            onPointerLeave={onPointerLeave}
          >
            <div className="h-1" />
            {rows.map(row => (
              <OrderBookRowContainer
                key={row.key}
                row={row}
                basePrice={basePrice}
                maxAsk={maxAsk}
                maxBid={maxBid}
              />
            ))}
            <div className="h-1" />
          </div>
        )}
      </div>

      <div className="border-t border-gray-100" />
      <TotalsBar buy={totalBuy} sell={totalAsk} />
    </div>
  );
};

export default OrderBook;
