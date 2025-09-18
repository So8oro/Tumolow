import React from 'react';

function StockChartSkeleton() {
  return (
    <div
      className="flex h-full flex-col overflow-hidden rounded-xl bg-white shadow-sm ring-1 ring-gray-200"
      aria-label="주식 차트 스켈레톤"
      role="status"
    >
      {/* 헤더 스켈레톤 */}
      <div className="flex items-center justify-between px-5 py-4">
        <div className="flex items-center gap-3">
          <div className="h-5 w-12 animate-pulse rounded bg-gray-200" />
        </div>
        <div className="flex items-center gap-2">
          <div className="h-8 w-20 animate-pulse rounded-full bg-gray-200" />
        </div>
      </div>

      {/* 타임프레임 선택 버튼 스켈레톤 */}
      <div className="flex items-center gap-2 border-b border-gray-100 px-5 py-3">
        {['1m', '5m', '15m', '30m', '60m', '1일', '1주', '1달'].map(label => (
          <div
            key={label}
            className="h-8 w-12 animate-pulse rounded-md bg-gray-200"
          />
        ))}
      </div>

      {/* 차트 영역 스켈레톤 */}
      <div className="relative flex-1 overflow-hidden">
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="flex flex-col items-center gap-4">
            <div className="h-8 w-8 animate-pulse rounded-full bg-gray-200" />
            <div className="h-4 w-32 animate-pulse rounded bg-gray-200" />
          </div>
        </div>

        {/* 차트 그리드 스켈레톤 */}
        <div className="absolute inset-0 opacity-20">
          {/* Y축 그리드 라인 */}
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={`y-${i}`}
              className="absolute right-0 left-0 h-px bg-gray-200"
              style={{ top: `${(i * 100) / 5}%` }}
            />
          ))}

          {/* X축 그리드 라인 */}
          {Array.from({ length: 8 }).map((_, i) => (
            <div
              key={`x-${i}`}
              className="absolute top-0 bottom-0 w-px bg-gray-200"
              style={{ left: `${(i * 100) / 7}%` }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

export default StockChartSkeleton;
