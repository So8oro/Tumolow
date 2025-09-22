import SkeletonLine from '@/shared/ui/SkeletonLine';
import { SidebarContentLabel } from '@/widgets/sidebar/model/useSidebarStore';

function MyInvestmentSidebarContentSkeleton() {
  return (
    <div
      role="region"
      aria-label={`${SidebarContentLabel.myInvestment}`}
      className="h-full space-y-1 bg-[#F6F7F9] p-4"
    >
      <div className="mb-6 flex items-center gap-3 border-b border-gray-200 pb-4">
        <div className="h-10 w-10 animate-pulse rounded-full bg-gradient-to-r from-emerald-200 to-teal-200" />
        <div className="flex-1">
          <div className="h-6 w-20 animate-pulse rounded bg-gray-200" />
          <div className="mt-1 h-4 w-32 animate-pulse rounded bg-gray-200" />
        </div>
      </div>

      <div className="mb-4 flex">
        <div className="flex justify-end">
          <div className="flex items-center gap-0 px-2 py-1 text-xs">
            <div className="h-6 w-12 animate-pulse rounded-l bg-gray-200" />
            <div className="h-6 w-12 animate-pulse rounded-r bg-gray-200" />
          </div>
        </div>
      </div>

      <div className="bg-muted/50 mb-4 rounded-lg p-3">
        <div className="mb-2 flex items-center justify-between">
          <SkeletonLine w="w-20" />
          <SkeletonLine w="w-28" />
        </div>
        <div className="flex items-center justify-between">
          <SkeletonLine w="w-20" />
          <SkeletonLine w="w-28" />
        </div>
      </div>

      <div aria-label="내 투자 종목 리스트">
        {Array.from({ length: 3 }).map((_, index) => (
          <div key={index} className="flex items-center justify-between gap-3">
            <div className="hover:bg-accent/50 flex w-full items-center justify-between gap-3 rounded-md px-2 py-2 transition-colors">
              <div className="flex items-center justify-between gap-3">
                <div className="h-8 w-8 animate-pulse rounded-full bg-gray-200" />
                <SkeletonLine w="w-16" />
              </div>

              <div className="flex items-center gap-3 p-2">
                <div className="text-right leading-tight">
                  <SkeletonLine w="w-20" />
                  <div className="mt-1 flex items-center justify-end gap-1">
                    <div className="h-2 w-2 animate-pulse rounded bg-gray-200" />
                    <SkeletonLine w="w-12" />
                    <div className="h-2 w-2 animate-pulse rounded bg-gray-200" />
                    <SkeletonLine w="w-8" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default MyInvestmentSidebarContentSkeleton;
