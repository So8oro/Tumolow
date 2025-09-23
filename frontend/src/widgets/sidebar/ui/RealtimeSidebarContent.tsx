import SidebarStock from '@/widgets/sidebar/ui/SidebarStock';
import { SidebarContentLabel } from '@/widgets/sidebar/model/useSidebarStore';
import useRealtimeCategoryStore, {
  RealtimeCategoryLabel,
} from '@/widgets/sidebar/model/useRealtimeCategoryStore';
import { useRealtimeChart } from '@/features/realtimechart/api/realtimechart';
import { StockDetail } from '@/widgets/realtimechart/model/realtimechartTypes';
import { REALTIME_TABS } from '@/widgets/realtimechart/model/constant';
import { getCompanyName } from '@/entities/stock/model/masterFile';
import { useQueryClient } from '@tanstack/react-query';

function RealtimeSidebarContent() {
  const category = useRealtimeCategoryStore.getState()
    .realtimeCategoryState as RealtimeCategoryLabel;

  const { data } = useRealtimeChart(category);
  const queryClient = useQueryClient();

  return (
    <div
      role="region"
      aria-label={`${SidebarContentLabel.realtime}`}
      className="flex h-full min-h-0 flex-col bg-[#F6F7F9] p-4" // ★ 핵심: flex-col + min-h-0
    >
      {/* 헤더: 고정 높이 */}
      <div className="mb-4 flex shrink-0 items-center gap-3 border-b border-gray-200 pb-4">
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-r from-orange-500 to-red-500">
          <svg
            className="h-5 w-5 text-white"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M13 10V3L4 14h7v7l9-11h-7z"
            />
          </svg>
        </div>
        <div className="flex-1">
          <h2 className="text-lg font-semibold text-gray-800">
            실시간 주식 Top 10
          </h2>
          <p className="text-sm text-gray-500">
            지금 주목받고 있는 실시간 주식을 확인해보세요
          </p>
        </div>
      </div>

      {/* 셀렉트: 고정 높이 */}
      <div className="mb-3 shrink-0">
        <select
          value={category}
          onChange={e => {
            useRealtimeCategoryStore
              .getState()
              .changeRealtimeCategoryState(
                e.target.value as RealtimeCategoryLabel,
              );
            queryClient.invalidateQueries({ queryKey: ['realtimeChart'] });
          }}
          className="rounded-md border border-gray-300 bg-white px-4 py-2 text-sm shadow-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none"
        >
          {REALTIME_TABS.map(tab => (
            <option key={tab} value={tab} className="px-3 py-2 text-sm">
              {tab}
            </option>
          ))}
        </select>
      </div>

      {/* 리스트: 남은 높이 모두 차지 + 스크롤 */}
      <div
        aria-label={`실시간 ${category}순 주식 리스트`}
        className="min-h-0 flex-1 overflow-y-auto" // ★ 핵심: flex-1 + min-h-0 + overflow
      >
        {(data?.Out ?? []).slice(0, 10).map((stock: StockDetail) => (
          <div
            key={stock.stockCode}
            className="flex items-center justify-between gap-3"
          >
            <SidebarStock
              sidebarStockData={{
                stockCode: stock.stockCode,
                stockName: getCompanyName(stock.stockCode),
                stockPrice: stock.price,
                stockChange: Math.abs(stock.change),
                stockChangeRate: Math.abs(stock.changeRate).toFixed(1),
                isDown: stock.change < 0,
              }}
            />
          </div>
        ))}
      </div>
    </div>
  );
}

export default RealtimeSidebarContent;
