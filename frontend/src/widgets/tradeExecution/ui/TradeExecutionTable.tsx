import React from 'react';
import { TradeExecution as TradeExecutionType } from '@/entities/tradeExecution/model/types';
import TradeExecutionHeader from '@/widgets/tradeExecution/ui/TradeExecutionHeader';
import TradeExecutionRow from '@/widgets/tradeExecution/ui/TradeExecutionRow';

interface TradeExecutionTableProps {
  executions: TradeExecutionType[];
  isLoading?: boolean;
  basePrice?: number;
  className?: string;
}

const TradeExecutionTable: React.FC<TradeExecutionTableProps> = ({
  executions,
  isLoading = false,
  basePrice = 80000,
  className = '',
}) => {
  if (isLoading) {
    return (
      <div
        className={`flex h-32 items-center justify-center text-gray-500 ${className}`}
      >
        <div className="text-sm">체결 정보를 불러오는 중...</div>
      </div>
    );
  }

  if (!executions || executions.length === 0) {
    return (
      <div
        className={`flex h-32 items-center justify-center text-gray-500 ${className}`}
      >
        <div className="text-sm">체결 정보가 없습니다.</div>
      </div>
    );
  }

  return (
    <div className={`flex h-full flex-col ${className}`}>
      <div className="flex-shrink-0">
        <table className="w-full">
          <TradeExecutionHeader />
        </table>
      </div>

      <div className="scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100 hover:scrollbar-thumb-gray-400 flex-1 overflow-y-auto">
        <div className="px-2 py-1">
          <div className="space-y-1">
            {executions.map((execution, index) => (
              <div
                key={execution.baseTime}
                className={`transition-colors hover:bg-gray-50 ${
                  index === executions.length - 1 ? 'mb-0' : 'mb-1'
                }`}
              >
                <TradeExecutionRow
                  execution={execution}
                  basePrice={basePrice}
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TradeExecutionTable;
