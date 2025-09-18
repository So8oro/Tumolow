import React from 'react';

interface OrderBookSkeletonProps {
  width?: string | number;
  height?: number;
}

const OrderBookSkeleton: React.FC<OrderBookSkeletonProps> = ({
  width = '100%',
  height = 400,
}) => {
  return (
    <div
      className="bg-white"
      style={{ width, height }}
      aria-label="호가창 로딩 중"
      role="status"
    >
      {/* 헤더 스켈레톤 */}
      <div className="flex items-center justify-between border-b border-gray-100 px-4 py-3">
        <div className="h-5 w-12 animate-pulse rounded bg-gray-200" />
        <div className="flex items-center gap-2">
          <div className="h-8 w-20 animate-pulse rounded-full bg-gray-200" />
          <div className="h-4 w-4 animate-pulse rounded bg-gray-200" />
        </div>
      </div>

      <div className="flex">
        {/* 호가창 메인 영역 스켈레톤 */}
        <div className="flex-1">
          {/* Ask 영역 스켈레톤 */}
          <div className="border-b border-gray-100">
            {Array.from({ length: 10 }).map((_, index) => (
              <div
                key={`ask-${index}`}
                className="flex items-center justify-between px-3 py-1.5"
              >
                <div className="flex items-center gap-2">
                  {index === 0 && (
                    <div className="h-4 w-6 animate-pulse rounded bg-gray-200" />
                  )}
                  <div className="flex flex-col gap-1">
                    <div className="h-4 w-16 animate-pulse rounded bg-gray-200" />
                    <div className="h-3 w-12 animate-pulse rounded bg-gray-200" />
                  </div>
                </div>
                <div className="h-4 w-12 animate-pulse rounded bg-gray-200" />
              </div>
            ))}
          </div>

          {/* Buy 영역 스켈레톤 */}
          <div>
            {Array.from({ length: 10 }).map((_, index) => (
              <div
                key={`buy-${index}`}
                className={`flex items-center justify-between px-3 py-1.5 ${
                  index === 0 ? 'rounded bg-gray-50' : ''
                }`}
              >
                <div className="flex items-center gap-2">
                  <div className="flex flex-col gap-1">
                    <div className="h-4 w-16 animate-pulse rounded bg-gray-200" />
                    <div className="h-3 w-12 animate-pulse rounded bg-gray-200" />
                  </div>
                </div>
                <div className="h-4 w-12 animate-pulse rounded bg-gray-200" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderBookSkeleton;
