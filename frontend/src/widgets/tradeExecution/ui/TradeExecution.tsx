import React from 'react';
import { TradeExecution as TradeExecutionType } from '@/entities/tradeExecution/model/types';
import TradeExecutionTable from '@/widgets/tradeExecution/ui/TradeExecutionTable';
import {
  isMarketClosed,
  getMarketCloseMessage,
} from '@/shared/lib/marketUtils';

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
  const marketClosed = isMarketClosed();
  const marketCloseMessage = getMarketCloseMessage();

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
          <TradeExecutionTable
            executions={executions}
            isLoading={isLoading}
            basePrice={basePrice}
            className="h-full"
          />
        )}
      </div>
    </div>
  );
};

export default TradeExecution;
