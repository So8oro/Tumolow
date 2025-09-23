function RankingListSkeleton() {
  return (
    <div aria-label="순위 목록" className="space-y-6">
      <div className="rounded-lg bg-gray-50 p-4">
        <div className="flex items-center justify-between">
          <div className="h-6 w-24 animate-pulse rounded bg-gray-200" />
          <div className="h-4 w-32 animate-pulse rounded bg-gray-200" />
        </div>
      </div>

      <div className="space-y-3">
        {Array.from({ length: 10 }).map((_, index) => (
          <div
            key={index}
            className="group cursor-pointer rounded-xl border border-gray-200 bg-white p-6 shadow-sm"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="h-12 w-12 animate-pulse rounded-full bg-gray-200" />
                <div>
                  <div className="h-6 w-32 animate-pulse rounded bg-gray-200" />
                  <div className="mt-1 h-4 w-20 animate-pulse rounded bg-gray-200" />
                </div>
              </div>

              <div className="text-right">
                <div className="h-6 w-24 animate-pulse rounded bg-gray-200" />
                <div className="mt-1 h-4 w-16 animate-pulse rounded bg-gray-200" />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-8">
        <div className="mb-4 flex items-center gap-2">
          <div className="h-px flex-1 bg-gray-300" />
          <div className="h-4 w-16 animate-pulse rounded bg-gray-200" />
          <div className="h-px flex-1 bg-gray-300" />
        </div>
        <div className="group cursor-pointer rounded-xl border border-blue-300 bg-gradient-to-r from-blue-50 to-indigo-50 p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="h-12 w-12 animate-pulse rounded-full bg-blue-200" />
              <div>
                <div className="h-6 w-16 animate-pulse rounded bg-blue-200" />
                <div className="mt-1 h-4 w-12 animate-pulse rounded bg-blue-200" />
              </div>
            </div>

            <div className="text-right">
              <div className="h-6 w-24 animate-pulse rounded bg-blue-200" />
              <div className="mt-1 h-4 w-16 animate-pulse rounded bg-blue-200" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default RankingListSkeleton;

