import { useRecentStock } from '@/entities/recentStock/model/hooks';
import SidebarStock from '@/widgets/sidebar/ui/SidebarStock';
import { SidebarStockData } from '@/widgets/sidebar/model/constants';
import { getCompanyName } from '@/entities/stock/model/masterFile';
import { SidebarContentLabel } from '@/widgets/sidebar/model/useSidebarStore';
import { RecentStockData } from '@/entities/recentStock/model/response';
import { useRemoveRecentStock } from '@/features/removeRecentStock/hooks';
import RemoveRecentStockButton from '@/entities/recentStock/ui/RemoveRecentStockButton';

function RecentSidebarContent() {
  const { data } = useRecentStock();
  const recentStockData: SidebarStockData[] = data?.Out?.map(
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
  ) || [];
  const { mutate: removeRecentStock } = useRemoveRecentStock();

  return (
    <div
      role="region"
      aria-label={`${SidebarContentLabel.recent}`}
      className="h-full space-y-1 bg-[#F6F7F9] p-4"
    >
      <div className="mb-6 flex items-center gap-3 border-b border-gray-200 pb-4">
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-r from-blue-500 to-cyan-500">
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
              d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
        </div>
        <div className="flex-1">
          <h2 className="text-lg font-semibold text-gray-800">최근 본 주식</h2>
          <p className="text-sm text-gray-500">
            최근 검색했던 주식을 확인해보세요
          </p>
        </div>
      </div>

      <div aria-label="최근 본 주식 리스트">
        {recentStockData.length > 0 ? (
          recentStockData.map((stock: SidebarStockData) => (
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
          ))
        ) : (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-gray-100">
              <svg
                className="h-8 w-8 text-gray-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            </div>
            <h3 className="mb-2 text-lg font-medium text-gray-700">
              최근 본 주식이 없습니다
            </h3>
            <p className="text-sm text-gray-500">
              주식을 검색하면 최근 본 주식에 추가됩니다
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default RecentSidebarContent;
