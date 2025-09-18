import React from 'react';
import { Heart } from 'lucide-react';

export interface ChartHeaderProps {
  title: string;
  onFavoriteClick?: () => void;
  className?: string;
}

/**
 * 차트 헤더 컴포넌트 (뷰만 담당)
 */
export const ChartHeader: React.FC<ChartHeaderProps> = ({
  title,
  onFavoriteClick,
  className = '',
}) => {
  return (
    <div className={`flex items-center justify-between px-5 py-4 ${className}`}>
      <div className="flex items-center gap-3">
        <h3 className="text-[15px] font-semibold text-gray-900">{title}</h3>
      </div>
      <div className="flex items-center gap-2">
        <button
          onClick={onFavoriteClick}
          className="flex items-center gap-1 rounded-full bg-gray-100 px-3 py-1.5 text-sm text-gray-700 transition hover:bg-gray-200"
        >
          <Heart className="h-4 w-4" />
          관심
        </button>
      </div>
    </div>
  );
};
