import { useInterestStock } from '@/entities/interestStock/model/hooks';
import SidebarStock from '@/widgets/sidebar/ui/SidebarStock';
import { InterestStockData } from '@/entities/interestStock/model/response';
import { SidebarStockData } from '@/widgets/sidebar/model/constants';
import { getCompanyName } from '@/entities/stock/model/masterFile';
import InterestHeart from '@/entities/interestStock/ui/InterestHeart';
import { useDeleteInterestStock } from '@/features/deleteInterestStock/api/hooks';
import { SidebarContentLabel } from '@/widgets/sidebar/model/useSidebarStore';

function InterestSidebarContent() {
  const { data } = useInterestStock();

  const interestStockData: SidebarStockData[] = data.Out.map(
    (stock: InterestStockData) => {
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
  const { mutate: deleteInterestStock } = useDeleteInterestStock();

  return (
    <div
      role="region"
      aria-label={`${SidebarContentLabel.interest}`}
      className="space-y-1 p-4"
    >
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-foreground text-lg font-semibold">관심 종목</h2>
      </div>

      <div className="mb-4">
        <p className="text-muted-foreground text-sm">관심 그룹에 담아보세요</p>
      </div>

      <div aria-label="관심 종목 리스트">
        {interestStockData.map((stock: SidebarStockData) => (
          <div
            key={stock.stockCode}
            className="flex items-center justify-between gap-3"
          >
            <SidebarStock sidebarStockData={stock} />
            <InterestHeart
              stockName={getCompanyName(stock.stockCode)}
              className="h-6 w-6"
              isInterestStock={true}
              onClick={() => deleteInterestStock(stock.stockCode)}
            />
          </div>
        ))}
      </div>
    </div>
  );
}

export default InterestSidebarContent;
