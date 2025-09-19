import React from 'react';
import { TradeExecutionRowProps } from '@/entities/tradeExecution/model/types';
import { formatExecutionData } from '@/entities/tradeExecution/lib/tradeExecutionUtils';

const TradeExecutionRow: React.FC<TradeExecutionRowProps> = ({
  execution,
  basePrice = 80000,
  className = '',
}) => {
  const formattedData = formatExecutionData(execution, basePrice);

  return (
    <div className={`flex items-center py-1 text-sm ${className}`}>
      <div className={`w-[40%] text-center ${formattedData.priceClassName}`}>
        {formattedData.price}
      </div>

      <div className="w-[20%] text-center text-gray-700">
        {formattedData.quantity}
      </div>

      <div
        className={`w-[20%] text-center ${formattedData.changeRateClassName}`}
      >
        {formattedData.changeRate}
      </div>

      <div className="w-[20%] pr-1 text-right text-xs text-gray-500">
        {formattedData.time}
      </div>
    </div>
  );
};

export default TradeExecutionRow;
