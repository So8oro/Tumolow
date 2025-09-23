import React from 'react';
import { Heart } from 'lucide-react';

interface ChartHeaderProps {
  title?: string;
  onInterestClick?: () => void;
  className?: string;
}

/**
 * 차트 헤더 컴포넌트
 */
export const ChartHeader: React.FC<ChartHeaderProps> = ({
  title = '차트',
  onInterestClick,
  className = '',
}) => {
  return (
    <div className={`flex items-center justify-between px-4 py-3 ${className}`}>
      <div className="flex items-center gap-3">
        <h3 className="text-[15px] font-semibold text-gray-900">{title}</h3>
      </div>
      <div className="flex items-center gap-2">
        <button
          onClick={onInterestClick}
          className="flex items-center gap-1 rounded-full bg-gray-100 px-3 py-1.5 text-sm text-gray-700 transition hover:bg-gray-200"
        >
          <Heart className="h-4 w-4" />
          관심
        </button>
      </div>
    </div>
  );
};
