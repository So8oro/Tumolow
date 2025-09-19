import React from 'react';
import { TradeExecutionRowProps } from '../model/types';

const TradeExecutionRow: React.FC<TradeExecutionRowProps> = ({
  execution,
  basePrice = 80000,
  className = '',
}) => {
  const formatPrice = (price: number) => {
    return price.toLocaleString();
  };

  const formatQuantity = (qty: number) => {
    return qty.toLocaleString();
  };

  const formatTime = (timestamp: number) => {
    const date = new Date(timestamp);
    const hours = date.getHours().toString().padStart(2, '0');
    const minutes = date.getMinutes().toString().padStart(2, '0');
    return `${hours}:${minutes}`;
  };

  const getPriceChangeRate = (price: number, base: number) => {
    const change = price - base;
    const rate = (change / base) * 100;
    return { change, rate };
  };

  const { change, rate } = getPriceChangeRate(execution.execPrice, basePrice);
  const isPositive = change > 0;
  const isNegative = change < 0;

  return (
    <div
      className={`mb-1 flex items-center py-1 text-sm transition-colors hover:bg-gray-50 ${className}`}
    >
      {/* 체결가 */}
      <div
        className={`w-[40%] text-center font-medium ${
          isPositive
            ? 'text-red-600'
            : isNegative
              ? 'text-blue-600'
              : 'text-gray-900'
        }`}
      >
        {formatPrice(execution.execPrice)}원
      </div>

      {/* 체결량 */}
      <div className="w-[20%] text-center text-gray-700">
        {formatQuantity(execution.execQty)}
      </div>

      {/* 등락률 */}
      <div
        className={`w-[20%] text-center text-xs ${
          isPositive
            ? 'text-red-600'
            : isNegative
              ? 'text-blue-600'
              : 'text-gray-500'
        }`}
      >
        {isPositive ? '+' : ''}
        {rate.toFixed(2)}%
      </div>

      {/* 체결 시간 */}
      <div className="w-[20%] pr-1 text-right text-xs text-gray-500">
        {formatTime(execution.execTime)}
      </div>
    </div>
  );
};

export default TradeExecutionRow;
