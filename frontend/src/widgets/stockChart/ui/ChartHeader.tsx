import React from 'react';
import InterestStockButton from '@/entities/interestStock/ui/InterestStockButton';

interface ChartHeaderProps {
  title?: string;
  stockCode: string;
  className?: string;
}

/**
 * 차트 헤더 컴포넌트
 */
export const ChartHeader: React.FC<ChartHeaderProps> = ({
  title = '차트',
  stockCode,
  className = '',
}) => {
  return (
    <div className={`flex items-center justify-between px-4 py-3 ${className}`}>
      <div className="flex items-center gap-3">
        <h3 className="text-[15px] font-semibold text-gray-900">{title}</h3>
      </div>
      <div className="flex items-center gap-2">
        <InterestStockButton stockCode={stockCode} />
      </div>
    </div>
  );
};
