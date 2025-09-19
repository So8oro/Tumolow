import { useRecentStock } from '@/entities/recentStock/model/hooks';
import SidebarStock from '@/widgets/sidebar/ui/SidebarStock';
import { SidebarStockData } from '@/widgets/sidebar/model/constants';
import { getCompanyName } from '@/entities/stock/model/masterFile';
import { SidebarContentLabel } from '@/widgets/sidebar/model/useSidebarStore';
import { RecentStockData } from '@/entities/recentStock/model/response';
import { useRemoveRecentStock } from '@/features/removeRecentStock/hooks';
import RemoveRecentStockButton from '@/entities/recentStock/ui/RemoveRecentStockButton';

function InterestSidebarContent() {
  const { data } = useRecentStock();
  const recentStockData: SidebarStockData[] = data.Out.map(
    (stock: RecentStockData) => {
      return {
        stockCode: stock.stockCode,
        stockName: getCompanyName(stock.stockCode),
        stockPrice: Math.abs(stock.price),
        stockChange: Math.abs(stock.change),
        stockChangeRate: Math.abs(stock.changeRate).toFixed(1),
        isDown: stock.change < 0,
      };
    },
  );
  const { mutate: removeRecentStock } = useRemoveRecentStock();

  return (
    <div
      role="region"
      aria-label={`${SidebarContentLabel.recent}`}
      className="space-y-1 p-4"
    >
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-foreground text-lg font-semibold">최근 본 주식</h2>
      </div>

      <div className="mb-4">
        <p className="text-muted-foreground text-sm">
          최근 검색했던 주식을 확인해보세요
        </p>
      </div>

      <div aria-label="최근 본 주식 리스트">
        {recentStockData.map((stock: SidebarStockData) => (
          <div
            key={stock.stockCode}
            className="flex items-center justify-between gap-3"
          >
            <SidebarStock sidebarStockData={stock} />
            <RemoveRecentStockButton
              stockName={getCompanyName(stock.stockCode)}
              onClick={() => removeRecentStock(stock.stockCode)}
            />
          </div>
        ))}
      </div>
    </div>
  );
}

export default InterestSidebarContent;
