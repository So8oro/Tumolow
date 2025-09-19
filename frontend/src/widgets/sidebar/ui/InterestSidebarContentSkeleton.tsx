import SkeletonLine from '@/shared/ui/SkeletonLine';
import { SidebarContentLabel } from '@/widgets/sidebar/model/useSidebarStore';

function InterestSidebarContentSkeleton() {
  return (
    <div
      role="region"
      aria-label={`${SidebarContentLabel.interest}`}
      className="space-y-1 p-4"
    >
      <div className="mb-4 flex items-center justify-between">
        <SkeletonLine w="w-24" />
      </div>

      <div className="mb-4">
        <SkeletonLine w="w-32" />
      </div>

      <div role="region" aria-label="관심 종목 리스트">
        {Array.from({ length: 3 }).map((_, index) => (
          <div key={index} className="flex items-center justify-between gap-3">
            <div className="hover:bg-accent/50 flex w-full items-center justify-around gap-3 rounded-md px-2 py-2">
              <div className="flex items-center justify-between gap-3">
                <div className="h-8 w-8 animate-pulse rounded bg-gray-200" />
                <SkeletonLine w="w-16" />
              </div>

              <div className="flex items-center gap-3 p-2">
                <div className="text-right leading-tight">
                  <SkeletonLine w="w-20" />
                  <div className="mt-1 flex items-center justify-end gap-1">
                    <SkeletonLine w="w-16" />
                  </div>
                </div>
              </div>
            </div>
            <div className="h-6 w-6 animate-pulse rounded bg-gray-200" />
          </div>
        ))}
      </div>
    </div>
  );
}

export default InterestSidebarContentSkeleton;
