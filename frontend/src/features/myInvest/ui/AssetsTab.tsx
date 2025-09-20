import { AssetCard, StockItem, AccountInfo } from "@/entities/asset";
import { formatCurrencyWithUnit } from "@/entities/asset/lib/formatUtils";
import InfiniteScrollList from "@/shared/ui/InfiniteScrollList";
import EmptyState from "@/shared/ui/EmptyState";
import { SkeletonList } from "@/shared/ui/LoadingSkeleton";
import ErrorFallback from "@/shared/ui/ErrorFallback";
import SectionCard from "@/shared/ui/SectionCard";
import { useAssetsData } from "@/entities/asset/model/hooks";
import { 
  calculateStockTotals, 
  calculateTotalAssets
} from "@/entities/asset/lib/assetUtils";
import { 
  ACCOUNT_NUMBER,
  ASSET_ICONS,
  ASSET_COLORS,
  PAGINATION,
  ERROR_MESSAGES
} from "../lib/constants";

function AssetsContent() {
  const { cashBalance, holdings, isLoading, isError, error, refetch } = useAssetsData();

  if (isLoading) {
    return (
      <div className="w-full" aria-label="자산 탭 콘텐츠">
        <AccountInfo 
          accountNumber={ACCOUNT_NUMBER}
          totalAssets={0}
          totalChange={0}
          totalChangePercent={0}
          isLoading={true}
        />
        <SectionCard title="보유 자산" className="mb-6">
          <div className="grid grid-cols-2 gap-6">
            <AssetCard 
              title="보유주식" 
              value="" 
              icon={<span className="text-white text-xs font-bold">{ASSET_ICONS.STOCK}</span>} 
              iconBgColor={ASSET_COLORS.STOCK} 
              isLoading={true} 
            />
            <AssetCard 
              title="예수금" 
              value="" 
              icon={<span className="text-white text-xs font-bold">{ASSET_ICONS.CASH}</span>} 
              iconBgColor={ASSET_COLORS.CASH} 
              isLoading={true} 
            />
          </div>
        </SectionCard>
        <SectionCard title="보유 종목">
          <SkeletonList count={PAGINATION.ASSETS_ITEMS_PER_PAGE} />
        </SectionCard>
      </div>
    );
  }

  if (isError) {
    return (
      <ErrorFallback 
        error={error} 
        reset={refetch}
        title={ERROR_MESSAGES.DATA_LOAD_FAILED}
      />
    );
  }

  const stockTotals = calculateStockTotals(holdings?.Out || []);
  const totalAssets = calculateTotalAssets(cashBalance?.cashBalance || 0, stockTotals);

  return (
    <div className="w-full" aria-label="자산 탭 콘텐츠">
      <AccountInfo 
        accountNumber={ACCOUNT_NUMBER}
        totalAssets={totalAssets.totalValue}
        totalChange={totalAssets.totalProfit}
        totalChangePercent={totalAssets.totalProfitPercent}
      />
      
      <SectionCard title="보유 자산" className="mb-6">
        <div className="grid grid-cols-2 gap-6">
          <AssetCard 
            title="보유주식" 
            value={formatCurrencyWithUnit(stockTotals.totalStockValue)} 
            icon={<span className="text-white text-xs font-bold">{ASSET_ICONS.STOCK}</span>} 
            iconBgColor={ASSET_COLORS.STOCK} 
          />
          <AssetCard 
            title="예수금" 
            value={formatCurrencyWithUnit(cashBalance?.cashBalance || 0)} 
            icon={<span className="text-white text-xs font-bold">{ASSET_ICONS.CASH}</span>} 
            iconBgColor={ASSET_COLORS.CASH} 
          />
        </div>
      </SectionCard>
      
      <SectionCard title="보유 종목">
        {holdings?.Out && holdings.Out.length > 0 ? (
          <InfiniteScrollList
            items={holdings.Out}
            itemsPerPage={PAGINATION.ASSETS_ITEMS_PER_PAGE}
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
          <EmptyState
            icon={ASSET_ICONS.PORTFOLIO}
            title="보유종목이 없습니다"
            description="주식을 구매하여 포트폴리오를 시작해보세요"
          />
        )}
      </SectionCard>
    </div>
  );
}

export default function AssetsTab() {
  return <AssetsContent />;
}
