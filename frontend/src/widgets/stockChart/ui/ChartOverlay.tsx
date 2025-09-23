import React from 'react';
import { X } from 'lucide-react';

interface ChartOverlayProps {
  isVisible: boolean;
  onClose: () => void;
  className?: string;
}

/**
 * 차트 위에 표시되는 API 유량 제한 안내 오버레이 컴포넌트
 */
export const ChartOverlay: React.FC<ChartOverlayProps> = ({
  isVisible,
  onClose,
  className = '',
}) => {
  if (!isVisible) return null;

  return (
    <div
      className={`absolute inset-0 z-10 flex items-center justify-center bg-white/40 backdrop-blur-sm ${className}`}
    >
      <div className="relative max-w-sm rounded-lg border border-gray-200 bg-white/10 p-6 text-center shadow-lg backdrop-blur-sm">
        {/* X 버튼 */}
        <button
          onClick={onClose}
          className="absolute top-2 right-2 p-1 text-gray-400 transition-colors hover:text-gray-600"
          aria-label="닫기"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="mb-4">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-orange-100">
            <svg
              className="h-6 w-6 text-orange-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z"
              />
            </svg>
          </div>
          <h3 className="mb-2 text-lg font-semibold text-gray-900">
            실시간 차트 서비스 안내
          </h3>
          <p className="text-sm leading-relaxed text-gray-600">
            API 유량 제한으로 인해
            <br />
            실시간 차트 제공이 어려운 점<br />
            <span className="font-medium text-gray-800">양해부탁드립니다</span>
          </p>
        </div>
        <div className="text-xs text-gray-500">
          현재 정적 차트 데이터로 표시됩니다
        </div>
      </div>
    </div>
  );
};
