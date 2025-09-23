import SkeletonLine from '@/shared/ui/SkeletonLine';

function RealtimeSidebarContentSkeleton() {
  return (
    <div
      role="region"
      aria-label="실시간 주식 Top 10 로딩 중"
      className="h-full space-y-1 bg-[#F6F7F9] p-4"
    >
      <div className="mb-6 flex items-center gap-3 border-b border-gray-200 pb-4">
        <div className="h-10 w-10 animate-pulse rounded-full bg-gradient-to-r from-orange-200 to-red-200" />
        <div className="flex-1">
          <div className="h-6 w-16 animate-pulse rounded bg-gray-200" />
          <div className="mt-1 h-4 w-32 animate-pulse rounded bg-gray-200" />
        </div>
      </div>

      <div className="mb-4 flex">
        <div className="h-10 w-full animate-pulse rounded-md bg-gray-200" />
      </div>

      <div aria-label="실시간 주식 리스트 로딩 중">
        {Array.from({ length: 10 }).map((_, index) => (
          <div
            key={index}
            className="mb-3 flex items-center justify-between gap-3"
          >
            <div className="flex h-16 flex-1 items-center gap-3">
              <div className="h-8 w-8 animate-pulse rounded-full bg-gray-200" />
              <div className="flex flex-col gap-1">
                <SkeletonLine w="w-20" />
              </div>
            </div>

            <div className="flex flex-col items-end gap-1">
              <SkeletonLine w="w-16" />
              <div className="h-3 w-12 animate-pulse rounded bg-gray-200" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default RealtimeSidebarContentSkeleton;
