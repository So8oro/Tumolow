function AssetsTabSkeleton() {
  return (
    <div className="w-full" aria-label="자산 탭 콘텐츠">
      {/* 자산 정보 스켈레톤 */}
      <div className="mb-6">
        <div className="h-4 w-48 animate-pulse rounded bg-gray-300 mb-2" />
        <div className="h-12 w-64 animate-pulse rounded bg-gray-300 mb-4" />
        <div className="h-6 w-40 animate-pulse rounded bg-gray-300" />
      </div>

      {/* 보유 자산 스켈레톤 */}
      <div className="bg-white rounded-2xl p-6 mb-6 border border-gray-200">
        <div className="h-6 w-24 animate-pulse rounded bg-gray-300 mb-4" />
        <div className="grid grid-cols-2 gap-6">
          {/* 주식 스켈레톤 */}
          <div className="h-20 w-full animate-pulse rounded-xl bg-gray-300" />
          {/* 예수금 스켈레톤 */}
          <div className="h-20 w-full animate-pulse rounded-xl bg-gray-300" />
        </div>
      </div>

      {/* 보유 종목 스켈레톤 */}
      <div className="bg-white rounded-2xl p-6 border border-gray-200">
        <div className="h-6 w-20 animate-pulse rounded bg-gray-300 mb-4" />
        <div className="space-y-3">
          {[...Array(8)].map((_, index) => (
            <div
              key={index}
              className="h-16 w-full animate-pulse rounded-lg bg-gray-300"
            />
          ))}
        </div>
      </div>
    </div>
  );
}

export default AssetsTabSkeleton;
