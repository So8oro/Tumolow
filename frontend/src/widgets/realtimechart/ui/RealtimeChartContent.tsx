import { Suspense } from 'react';
import { useRealtimeChart } from '@/features/realtimechart/api/realtimechart';
import { StockTable } from './StockTable';
import { Pagination } from '@/shared/ui/Pagination/Pagination';
import { useRealtimeChartLogic } from '../lib/useRealtimeChartLogic';
import RealtimeChartSkeleton from './RealtimeChartSkeleton';
import { useLocation } from 'react-router-dom';

type RealtimeChartContentProps = {
  selectedTab: string;
};

function RealtimeChartContent({ selectedTab }: RealtimeChartContentProps) {
  const location = useLocation();
  const isHomePage = location.pathname === '/';

  // API 데이터 가져오기 - Suspense 모드에서는 data가 항상 존재함
  const { data: realtimeChartData } = useRealtimeChart(selectedTab, {
    refetchInterval: 5000, // 5초마다 폴링
    refetchIntervalInBackground: false, // 백그라운드에서는 폴링하지 않음
    enabled: isHomePage, // 홈페이지에 있을 때만 활성화
  });
  const stocks = realtimeChartData?.Out || [];

  const {
    currentPage,
    currentItems,
    totalPages,
    handleStockClick,
    handleFavoriteClick,
    handlePageChange,
    interestStockCodes,
  } = useRealtimeChartLogic({ stocks, selectedTab });

  return (
    <article
      aria-label="실시간차트콘텐츠"
      className="flex h-full w-full flex-col"
    >
      {/* 테이블 */}
      <div className="block flex-1 overflow-x-auto">
        <StockTable
          stocks={currentItems}
          selectedTab={selectedTab}
          currentPage={currentPage}
          itemsPerPage={10}
          onStockClick={handleStockClick}
          onFavoriteClick={handleFavoriteClick}
          interestStockCodes={interestStockCodes}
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
export default function RealtimeChartContentWithSuspense(
  props: RealtimeChartContentProps,
) {
  return (
    <Suspense fallback={<RealtimeChartSkeleton />}>
      <RealtimeChartContent {...props} />
    </Suspense>
  );
}
