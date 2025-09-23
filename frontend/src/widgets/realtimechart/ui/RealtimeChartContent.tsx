import { Suspense } from 'react';
import { useRealtimeChart } from '@/features/realtimechart/api/realtimechart';
import { StockTable } from './StockTable';
import { Pagination } from '@/shared/ui/Pagination/Pagination';
import { useRealtimeChartLogic } from '../lib/useRealtimeChartLogic';
import RealtimeChartSkeleton from './RealtimeChartSkeleton';

type RealtimeChartContentProps = {
  selectedTab: string;
};

function RealtimeChartContent({ selectedTab }: RealtimeChartContentProps) {
  // API 데이터 가져오기 - Suspense 모드에서는 data가 항상 존재함
  const { data: realtimeChartData } = useRealtimeChart(selectedTab);
  const stocks = realtimeChartData.Out;

  const {
    currentPage,
    currentItems,
    totalPages,
    handleStockClick,
    handleFavoriteClick,
    handlePageChange,
  } = useRealtimeChartLogic({ stocks, selectedTab });

  return (
    <article aria-label="실시간차트콘텐츠" className="w-full h-full flex flex-col">
      {/* 테이블 */}
      <div className="flex-1 block overflow-x-auto">
        <StockTable
          stocks={currentItems}
          selectedTab={selectedTab}
          currentPage={currentPage}
          itemsPerPage={10}
          onStockClick={handleStockClick}
          onFavoriteClick={handleFavoriteClick}
        />
      </div>

      {/* 페이지네이션 */}
      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={handlePageChange}
      />
    </article>
  );
}

// Suspense로 감싸진 컴포넌트
export default function RealtimeChartContentWithSuspense(props: RealtimeChartContentProps) {
  return (
    <Suspense fallback={<RealtimeChartSkeleton />}>
      <RealtimeChartContent {...props} />
    </Suspense>
  );
}

