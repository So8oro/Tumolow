import React from 'react';

interface ChartErrorProps {
  error: Error;
  className?: string;
}

/**
 * 차트 에러 표시 컴포넌트
 */
export const ChartError: React.FC<ChartErrorProps> = ({
  error,
  className = '',
}) => {
  return (
    <div
      className={`flex h-full flex-col items-center justify-center rounded-2xl bg-white shadow-sm ring-1 ring-gray-100 ${className}`}
    >
      <div className="text-center">
        <h3 className="text-lg font-semibold text-gray-900">차트 로딩 오류</h3>
        <p className="mt-2 text-sm text-gray-600">{error.message}</p>
      </div>
    </div>
  );
};
