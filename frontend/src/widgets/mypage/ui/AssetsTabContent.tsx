import { Copy } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { getCompanyName } from "@/entities/stock/model/masterFile";
import InfiniteScrollList from "./InfiniteScrollList";
import { useCashBalance, useHoldings } from "@/features/mypage/api/me";

function AssetsTabContent() {
  const navigate = useNavigate();
  
  // API 호출로 데이터 가져오기
  const { data: cashBalance, isLoading: cashBalanceLoading } = useCashBalance();
  const { data: holdings, isLoading: holdingsLoading } = useHoldings();

  // 로딩 중이면 빈칸으로 표시
  if (cashBalanceLoading || holdingsLoading) {
    return (
      <div className="w-full" aria-label="자산 탭 콘텐츠">
        {/* 자산 정보 */}
        <div className="mb-6">
          <div className="flex items-center space-x-2 text-gray-600 mb-2">
            <span className="text-sm">투모로우 177-01-075884</span>
            <button className="p-1 hover:bg-gray-100 rounded">
              <Copy className="w-4 h-4" />
            </button>
          </div>
          <div className="text-5xl font-bold text-gray-900 mb-4">
            <div className="h-16 w-64 animate-pulse rounded bg-gray-200"></div>
          </div>
          <div className="text-lg font-medium">
            <div className="h-6 w-48 animate-pulse rounded bg-gray-200"></div>
          </div>
        </div>

        {/* 보유 자산 */}
        <div className="bg-white rounded-2xl p-6 mb-6 border border-gray-200">
          <h2 className="text-lg font-bold text-gray-900 mb-4">보유 자산</h2>
          <div className="grid grid-cols-2 gap-6">
            {/* 주식 */}
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-red-500 rounded-lg flex items-center justify-center">
                  <span className="text-white text-xs font-bold">📈</span>
                </div>
                <div>
                  <div className="font-medium text-gray-900">보유주식</div>
                  <div className="text-2xl font-bold text-gray-900">
                    <div className="h-8 w-24 animate-pulse rounded bg-gray-200"></div>
                  </div>
                </div>
              </div>
            </div>

            {/* 예수금 */}
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center">
                  <span className="text-white text-xs font-bold">💰</span>
                </div>
                <div>
                  <div className="font-medium text-gray-900">예수금</div>
                  <div className="text-2xl font-bold text-gray-900">
                    <div className="h-8 w-20 animate-pulse rounded bg-gray-200"></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 보유 종목 */}
        <div className="bg-white rounded-2xl p-6 border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">보유 종목</h3>
          <div className="space-y-3">
            {[...Array(8)].map((_, index) => (
              <div
                key={index}
                className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
              >
                <div>
                  <div className="h-4 w-20 mb-2 animate-pulse rounded bg-gray-200"></div>
                  <div className="h-3 w-12 animate-pulse rounded bg-gray-200"></div>
                </div>
                <div className="text-right">
                  <div className="h-4 w-16 mb-2 animate-pulse rounded bg-gray-200"></div>
                  <div className="h-3 w-20 animate-pulse rounded bg-gray-200"></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // 보유주식 총 가치 계산
  const totalStockValue = holdings?.Out.reduce((sum, stock) => sum + (stock.price * stock.qty), 0) || 0;
  const totalStockAvgValue = holdings?.Out.reduce((sum, stock) => sum + (stock.avgPrice * stock.qty), 0) || 0;
  const totalStockProfit = totalStockValue - totalStockAvgValue;
  const totalStockProfitPercent = totalStockAvgValue > 0 ? ((totalStockProfit / totalStockAvgValue) * 100) : 0;
  const totalAssets = (cashBalance?.cashBalance || 0) + totalStockValue;
  
  // 전체 자산 변동 계산 (예수금은 변동 없음, 주식만 변동)
  const totalAssetsChange = totalStockProfit;
  const totalAssetsChangePercent = totalStockAvgValue > 0 ? ((totalStockProfit / totalStockAvgValue) * 100) : 0;

  return (
    <div className="w-full" aria-label="자산 탭 콘텐츠">
      {/* 자산 정보 */}
      <div className="mb-6">
        <div className="flex items-center space-x-2 text-gray-600 mb-2">
          <span className="text-sm">투모로우 177-01-075884</span>
          <button className="p-1 hover:bg-gray-100 rounded">
            <Copy className="w-4 h-4" />
          </button>
        </div>
        <div className="text-5xl font-bold text-gray-900 mb-4">{totalAssets.toLocaleString()}원</div>
        <div className={`text-lg font-medium ${totalAssetsChange >= 0 ? 'text-green-600' : 'text-red-600'}`}>
          {totalAssetsChange >= 0 ? '+' : ''}{totalAssetsChange.toLocaleString()}원 ({totalAssetsChange >= 0 ? '+' : ''}{totalAssetsChangePercent.toFixed(1)}%) 오늘
        </div>
      </div>

      {/* 보유 자산 */}
      <div className="bg-white rounded-2xl p-6 mb-6 border border-gray-200">
        <h2 className="text-lg font-bold text-gray-900 mb-4">보유 자산</h2>
        <div className="grid grid-cols-2 gap-6">
          {/* 주식 */}
          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-red-500 rounded-lg flex items-center justify-center">
                <span className="text-white text-xs font-bold">📈</span>
              </div>
              <div>
                <div className="font-medium text-gray-900">보유주식</div>
                <div className="text-2xl font-bold text-gray-900">{totalStockValue.toLocaleString()}원</div>
              </div>
            </div>
          </div>

          {/* 예수금 */}
          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center">
                <span className="text-white text-xs font-bold">💰</span>
              </div>
              <div>
                <div className="font-medium text-gray-900">예수금</div>
                <div className="text-2xl font-bold text-gray-900">{cashBalance?.cashBalance.toLocaleString()}원</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 보유 종목 */}
      <div className="bg-white rounded-2xl p-6 border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">보유 종목</h3>
        {holdings?.Out && holdings.Out.length > 0 ? (
          <InfiniteScrollList
            items={holdings.Out}
            itemsPerPage={8}
            className="space-y-3"
            renderItem={(stock, index) => {
              const profit = stock.price - stock.avgPrice;
              const isProfit = stock.changePercent >= 0;
              const companyName = getCompanyName(stock.stockCode);
              
              return (
                <div
                  key={index}
                  className="flex items-center justify-between p-3 bg-gray-50 rounded-lg cursor-pointer hover:bg-gray-100 transition-colors"
                  onClick={() => navigate(`/stockDetail/${stock.stockCode}`)}
                >
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 rounded-lg overflow-hidden bg-white border border-gray-200 flex items-center justify-center">
                      <img
                        src={`/src/assets/companyLogos/${stock.stockCode}.png`}
                        alt={`${companyName} 로고`}
                        className="w-8 h-8 object-contain"
                        onError={(e) => {
                          const target = e.target as HTMLImageElement;
                          target.style.display = 'none';
                          target.parentElement!.innerHTML = '<span class="text-xs text-gray-500 font-medium">' + stock.stockCode + '</span>';
                        }}
                      />
                    </div>
                    <div>
                      <div className="font-medium text-gray-900">{companyName}</div>
                      <div className="text-sm text-gray-500">{stock.qty}주</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-medium text-gray-900">{stock.price.toLocaleString()}원</div>
                    <div className={`text-sm ${isProfit ? "text-green-500" : "text-red-500"}`}>
                      {isProfit ? '+' : ''}{profit.toLocaleString()}원 ({isProfit ? '+' : ''}{stock.changePercent.toFixed(1)}%)
                    </div>
                  </div>
                </div>
              );
            }}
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

export default AssetsTabContent;
