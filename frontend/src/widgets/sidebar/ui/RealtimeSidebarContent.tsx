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
import useSidebarStore from '@/widgets/sidebar/model/useSidebarStore';
function RealtimeSidebarContent() {
  const sidebarState = useSidebarStore(s => s.sidebarState);
  const isSidebarOpen = sidebarState !== 'closed';
  const isRealtimeTabOpen = sidebarState === SidebarContentLabel.realtime;
  
  const { data } = useRealtimeChart(
    useRealtimeCategoryStore.getState()
      .realtimeCategoryState as RealtimeCategoryLabel,
    {
      refetchInterval: (isSidebarOpen && isRealtimeTabOpen) ? 5000 : 0, // 사이드바가 열려있고 실시간 탭일 때만 폴링
      refetchIntervalInBackground: false,
    }
  );
  const queryClient = useQueryClient();

  return (
    <div
      role="region"
      aria-label={`${SidebarContentLabel.realtime}`}
      className="h-full space-y-1 bg-[#F6F7F9] p-4"
    >
      <div className="mb-6 flex items-center gap-3 border-b border-gray-200 pb-4">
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

      <div className="mb-4 flex">
        <select
          value={
            useRealtimeCategoryStore.getState()
              .realtimeCategoryState as RealtimeCategoryLabel
          }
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
            <option
              key={tab}
              value={tab}
              className="px-3 py-2 text-sm hover:bg-gray-100 focus:bg-blue-50 focus:text-blue-700"
            >
              {tab}
            </option>
          ))}
        </select>
      </div>

      <div
        aria-label={`실시간 ${useRealtimeCategoryStore.getState().realtimeCategoryState as RealtimeCategoryLabel}순 주식 리스트`}
      >
        {data.Out.slice(0, 10).map((stock: StockDetail) => (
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
