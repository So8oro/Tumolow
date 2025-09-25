import React from 'react';
import { useTradeExecutionSSEProvider } from '@/entities/tradeExecution/model/useTradeExecutionSSEProvider';
import { useTradeExecutionSubscription } from '@/entities/tradeExecution/model/useTradeExecutionSubscription';
import { TradeExecutionContainerProps } from '@/entities/tradeExecution/model/types';
import TradeExecution from '@/widgets/tradeExecution/ui/TradeExecution';
import { isMarketClosed, getMarketCloseMessage } from '@/shared/lib/marketUtils';

const TradeExecutionContainer: React.FC<TradeExecutionContainerProps> = ({
  stockCode,
  basePrice = 80000,
  className = '',
  maxHeight,
}) => {
  // SSE 연결 관리 (구독자 수 관리)
  useTradeExecutionSSEProvider(stockCode);

  // 스토어에서 데이터 구독
  const { executions, isLoading, error } =
    useTradeExecutionSubscription(stockCode);

  console.log('체결 정보 컨테이너 렌더링:', {
    stockCode,
    isLoading,
    error: error?.message,
    executionsCount: executions?.length || 0,
    sampleExecutions: executions?.slice(0, 2),
  });

  if (isLoading) {
    const marketClosed = isMarketClosed();
    const marketCloseMessage = getMarketCloseMessage();

    if (marketClosed) {
      return (
        <div className="flex h-full flex-col overflow-hidden rounded-xl border border-gray-300 bg-white shadow-sm">
          <div className="border-b border-gray-100 bg-white px-4 py-3">
            <h3 className="text-[15px] font-semibold text-gray-900">
              실시간 체결 정보
            </h3>
          </div>
          <div className="flex h-64 items-center justify-center">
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
        </div>
      );
    }

    return (
      <div className="flex h-full flex-col overflow-hidden rounded-xl border border-gray-300 bg-white shadow-sm">
        <div className="border-b border-gray-100 bg-white px-4 py-3">
          <h3 className="text-[15px] font-semibold text-gray-900">
            실시간 체결 정보
          </h3>
        </div>
        <div className="flex h-64 items-center justify-center">
          <div className="text-gray-500">체결 정보를 불러오는 중...</div>
        </div>
      </div>
    );
  }

  if (error) {
    // 에러가 발생했을 때 장마감 시간인지 확인
    const marketClosed = isMarketClosed();
    const marketCloseMessage = getMarketCloseMessage();
    
    return (
      <div className="flex h-full flex-col overflow-hidden rounded-xl border border-gray-300 bg-white shadow-sm">
        <div className="border-b border-gray-100 bg-white px-4 py-3">
          <h3 className="text-[15px] font-semibold text-gray-900">
            실시간 체결 정보
          </h3>
        </div>
        <div className="flex h-64 items-center justify-center">
          {marketClosed ? (
            <div className="text-center">
              <div className="mb-2 text-2xl">🔒</div>
              <div className="text-lg font-semibold text-gray-600">
                {marketCloseMessage}
              </div>
              <div className="text-sm text-gray-500">
                다음 거래일 오전 9시에 다시 시작됩니다
              </div>
            </div>
          ) : (
            <div className="bg-red-50 text-sm text-red-500">
              체결 정보를 불러올 수 없습니다.
            </div>
          )}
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
