function StockMetadataSkeleton() {
  return (
    <div
      aria-label="주식 메타데이터 스켈레톤"
      className="mb-4 flex items-center justify-between"
      aria-hidden="true"
    >
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <div className="h-12 w-12 animate-pulse rounded-md bg-gray-200" />
          <div className="flex flex-col gap-2">
            <div className="h-4 w-32 animate-pulse rounded bg-gray-200" />
            <div className="flex items-center gap-2">
              <div className="h-6 w-24 animate-pulse rounded bg-gray-200" />
              <div className="h-4 w-20 animate-pulse rounded bg-gray-200" />
              <div className="h-4 w-24 animate-pulse rounded bg-gray-200" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default StockMetadataSkeleton;
