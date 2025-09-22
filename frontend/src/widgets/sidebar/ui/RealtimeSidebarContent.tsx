import SidebarStock from '@/widgets/sidebar/ui/SidebarStock';
import { SidebarContentLabel } from '@/widgets/sidebar/model/useSidebarStore';
import useRealtimeCategoryStore, {
  RealtimeCategoryLabel,
} from '@/widgets/sidebar/model/useRealtimeCategoryStore';
import { useRealtimeChart } from '@/features/realtimechart/api/realtimechart';
import { StockDetail } from '@/widgets/realtimechart/model/realtimechartTypes';
import { REALTIME_TABS } from '@/widgets/realtimechart/model/constant';
import { getCompanyName } from '@/entities/stock/model/masterFile';
function MyInvestmentSidebarContent() {
  const { data } = useRealtimeChart(
    useRealtimeCategoryStore.getState()
      .realtimeCategoryState as RealtimeCategoryLabel,
  );

  return (
    <div
      role="region"
      aria-label={`${SidebarContentLabel.realtime}`}
      className="space-y-1 p-4"
    >
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-foreground text-lg font-semibold">
          실시간 주식 Top 10
        </h2>
      </div>

      <div className="mb-4 flex">
        <p className="text-muted-foreground flex-1 text-sm">
          지금 주목받고 있는 실시간 주식을 확인해보세요
        </p>
      </div>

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
                stockChange: stock.change,
                stockChangeRate: stock.changeRate.toFixed(1),
                isDown: stock.change < 0,
              }}
            />
          </div>
        ))}
      </div>
    </div>
  );
}

export default MyInvestmentSidebarContent;
