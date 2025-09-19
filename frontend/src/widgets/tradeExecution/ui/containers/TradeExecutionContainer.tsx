import React from 'react';
import { useTradeExecution } from '@/entities/tradeExecution/model/hooks';
import { TradeExecutionContainerProps } from '@/entities/tradeExecution/model/types';
import TradeExecution from '@/widgets/tradeExecution/ui/TradeExecution';

const TradeExecutionContainer: React.FC<TradeExecutionContainerProps> = ({
  stockCode,
  basePrice = 80000,
  className = '',
  maxHeight,
}) => {
  console.log('TradeExecutionContainer 렌더링:', { stockCode, basePrice });
  const { data: executions, isLoading, error } = useTradeExecution(stockCode);

  console.log('TradeExecution 데이터 상태:', { executions, isLoading, error });

  if (error) {
    return (
      <div className="flex h-full flex-col overflow-hidden rounded-xl border border-gray-300 bg-white shadow-sm">
        <div className="border-b border-gray-100 bg-white px-4 py-3">
          <h3 className="text-[15px] font-semibold text-gray-900">
            실시간 체결 정보
          </h3>
        </div>
        <div className="flex h-64 items-center justify-center bg-red-50">
          <div className="text-sm text-red-500">
            체결 정보를 불러올 수 없습니다.
          </div>
        </div>
      </div>
    );
  }

  return (
    <TradeExecution
      executions={executions || []}
      isLoading={isLoading}
      basePrice={basePrice}
      className={className}
      maxHeight={maxHeight}
    />
  );
};

export default TradeExecutionContainer;
