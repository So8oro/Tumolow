import React from 'react';
import { TradeExecution } from '../model/types';
import TradeExecutionRow from './TradeExecutionRow';
import TradeExecutionHeader from './TradeExecutionHeader';

interface TradeExecutionContentProps {
  executions: TradeExecution[];
  isLoading?: boolean;
  basePrice?: number;
}

/**
 * 상위 flex 컨테이너에도 min-h-0이 필요합니다.
 * 예) <section className="flex h-full flex-col min-h-0">...</section>
 */
const TradeExecutionContent: React.FC<TradeExecutionContentProps> = ({
  executions,
  isLoading = false,
  basePrice = 80000,
}) => {
  if (isLoading) {
    return (
      <div className="flex h-full min-h-0 items-center justify-center bg-gray-50">
        <div className="text-sm text-gray-500">체결 정보를 불러오는 중...</div>
      </div>
    );
  }

  if (!executions || executions.length === 0) {
    return (
      <div className="flex h-full min-h-0 items-center justify-center">
        <div className="text-sm text-gray-500">체결 정보가 없습니다.</div>
      </div>
    );
  }

  return (
    <div className="flex h-full min-h-0 flex-col">
      <TradeExecutionHeader />
      <div className="min-h-0 flex-1 border-t border-gray-100">
        {/* 스크롤되는 뷰포트 */}
        <div className="mx-auto h-full max-w-[520px] overflow-y-auto px-2 py-1">
          <div className="h-1" />
          <div className="divide-y divide-gray-100">
            {executions.map((execution, index) => (
              <div
                key={execution.execId}
                className={index === executions.length - 1 ? 'mb-0' : ''}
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

export default TradeExecutionContent;
