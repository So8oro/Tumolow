import React from 'react';
import { TradeExecution as TradeExecutionType } from '@/entities/tradeExecution/model/types';
import TradeExecutionTable from '@/widgets/tradeExecution/ui/TradeExecutionTable';

interface TradeExecutionComponentProps {
  executions: TradeExecutionType[];
  isLoading?: boolean;
  basePrice?: number;
  className?: string;
  maxHeight?: string;
}

const TradeExecution: React.FC<TradeExecutionComponentProps> = ({
  executions,
  isLoading = false,
  basePrice = 80000,
  className = '',
  maxHeight = 'max-h-80',
}) => {
  console.log('TradeExecution 컴포넌트 렌더링:', {
    executions: executions?.length,
    isLoading,
    basePrice,
  });

  return (
    <div
      className={`flex h-full flex-col overflow-hidden rounded-xl border border-gray-300 bg-white shadow-sm ${className}`}
      style={{ maxHeight }}
    >
      <div className="border-b border-gray-100 bg-white px-4 py-3">
        <h3 className="text-[15px] font-semibold text-gray-900">
          실시간 체결 정보
        </h3>
      </div>

      <div className="flex-1 overflow-hidden">
        <TradeExecutionTable
          executions={executions}
          isLoading={isLoading}
          basePrice={basePrice}
          className="h-full"
        />
      </div>
    </div>
  );
};

export default TradeExecution;
