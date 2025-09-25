import React from 'react';

const TradeExecutionHeader: React.FC = () => {
  return (
    <div className="border-b border-gray-100 bg-gray-50">
      <div className="flex items-center py-1.5 pr-3 text-xs font-medium text-gray-600">
        <div className="w-[40%] text-center">체결가</div>
        <div className="w-[20%] text-center">누적 체결량</div>
        <div className="w-[20%] text-center">등락률</div>
        <div className="w-[20%] text-center">시간</div>
      </div>
    </div>
  );
};

export default TradeExecutionHeader;
