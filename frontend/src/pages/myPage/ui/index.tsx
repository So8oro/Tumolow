import { useState } from "react";
import { Suspense } from "react";
import { QueryBoundary } from "@/shared/ui/QueryBoundary";
import TabNavigation from "@/shared/ui/TabNavigation";
import { 
  useCashBalance, 
  useHoldings, 
  calculateStockTotals, 
  calculateTotalAssets,
  AssetCard,
  StockItem,
  AccountInfo
} from "@/entities/asset";
import { formatCurrencyWithUnit } from "@/entities/asset/lib/formatUtils";
import InfiniteScrollList from "@/shared/ui/InfiniteScrollList";

function AssetsContent() {
  const { data: cashBalance, isLoading: cashBalanceLoading } = useCashBalance();
  const { data: holdings, isLoading: holdingsLoading } = useHoldings();
  const isLoading = cashBalanceLoading || holdingsLoading;

  if (isLoading) {
    return (
      <div className="w-full" aria-label="자산 탭 콘텐츠">
        <AccountInfo 
          accountNumber="177-01-075884"
          totalAssets={0}
          totalChange={0}
          totalChangePercent={0}
          isLoading={true}
        />
        <div className="bg-white rounded-2xl p-6 mb-6 border border-gray-200">
          <h2 className="text-lg font-bold text-gray-900 mb-4">보유 자산</h2>
          <div className="grid grid-cols-2 gap-6">
            <AssetCard title="보유주식" value="" icon={<span className="text-white text-xs font-bold">📈</span>} iconBgColor="bg-red-500" isLoading={true} />
            <AssetCard title="예수금" value="" icon={<span className="text-white text-xs font-bold">💰</span>} iconBgColor="bg-blue-500" isLoading={true} />
          </div>
        </div>
        <div className="bg-white rounded-2xl p-6 border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">보유 종목</h3>
          <div className="space-y-3">
            {[...Array(8)].map((_, index) => (
              <StockItem key={index} stockCode="" price={0} avgPrice={0} qty={0} changePercent={0} isLoading={true} />
            ))}
          </div>
        </div>
      </div>
    );
  }

  const stockTotals = calculateStockTotals(holdings?.Out || []);
  const totalAssets = calculateTotalAssets(cashBalance?.cashBalance || 0, stockTotals);

  return (
    <div className="w-full" aria-label="자산 탭 콘텐츠">
      <AccountInfo 
        accountNumber="177-01-075884"
        totalAssets={totalAssets.totalValue}
        totalChange={totalAssets.totalProfit}
        totalChangePercent={totalAssets.totalProfitPercent}
      />
      <div className="bg-white rounded-2xl p-6 mb-6 border border-gray-200">
        <h2 className="text-lg font-bold text-gray-900 mb-4">보유 자산</h2>
        <div className="grid grid-cols-2 gap-6">
          <AssetCard title="보유주식" value={formatCurrencyWithUnit(stockTotals.totalStockValue)} icon={<span className="text-white text-xs font-bold">📈</span>} iconBgColor="bg-red-500" />
          <AssetCard title="예수금" value={formatCurrencyWithUnit(cashBalance?.cashBalance || 0)} icon={<span className="text-white text-xs font-bold">💰</span>} iconBgColor="bg-blue-500" />
        </div>
      </div>
      <div className="bg-white rounded-2xl p-6 border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">보유 종목</h3>
        {holdings?.Out && holdings.Out.length > 0 ? (
          <InfiniteScrollList
            items={holdings.Out}
            itemsPerPage={8}
            className="space-y-3"
            renderItem={(stock, index) => (
              <StockItem
                key={`${stock.stockCode}-${index}`}
                stockCode={stock.stockCode}
                price={stock.price}
                avgPrice={stock.avgPrice}
                qty={stock.qty}
                changePercent={stock.changePercent}
              />
            )}
          />
        ) : (
          <div className="flex flex-col items-center justify-center py-12 text-gray-500">
            <div className="text-4xl mb-4">📈</div>
            <div className="text-lg font-medium mb-2">보유종목이 없습니다</div>
            <div className="text-sm">주식을 구매하여 포트폴리오를 시작해보세요</div>
          </div>
        )}
      </div>
    </div>
  );
}

function MyPage() {
  const [activeTab, setActiveTab] = useState("자산");

  const tabs = [
    { name: "자산", active: true },
    { name: "거래내역", active: false },
  ];

  const renderContent = () => {
    switch (activeTab) {
      case "자산":
        return (
          <QueryBoundary
            pendingFallback={<div className="animate-pulse">로딩 중...</div>}
            errorFallback={(reset: () => void, error: unknown) => (
              <div role="alert" className="w-full rounded-md border border-red-200 bg-red-50 p-6 text-center">
                <h3 className="text-lg font-semibold text-red-800 mb-2">데이터를 불러올 수 없습니다</h3>
                <p className="text-sm text-red-700 mb-4">{(error as Error)?.message || "알 수 없는 오류가 발생했습니다."}</p>
                <button onClick={reset} className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700">
                  다시 시도
                </button>
              </div>
            )}
          >
            <Suspense fallback={<div className="animate-pulse">로딩 중...</div>}>
              <AssetsContent />
            </Suspense>
          </QueryBoundary>
        );
      case "거래내역":
        return (
          <div className="w-full" aria-label="거래내역 탭 콘텐츠">
            <div className="bg-white rounded-2xl p-6 border border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">거래내역</h3>
              <div className="flex items-center justify-center h-64">
                <div className="text-gray-500">거래내역이 없습니다.</div>
              </div>
            </div>
          </div>
        );
      default:
        return <AssetsContent />;
    }
  };

  return (
    <main aria-label="my-page" className="bg-background relative w-full min-h-screen">
      <div className="h-screen bg-gray-50">
        <div className="flex h-full">
          <div className="w-64 bg-white border-r border-gray-200 min-h-screen flex-shrink-0" aria-label="마이페이지 사이드바">
            <div className="p-6">
              <TabNavigation tabs={tabs} activeTab={activeTab} onTabChange={setActiveTab} />
            </div>
          </div>
          <div className="flex-1 px-8 py-6 pr-24 sm:pr-28 lg:pr-32 overflow-y-auto">
            <div className="max-w-6xl mx-auto">
              {renderContent()}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

export default MyPage;
