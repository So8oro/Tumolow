import { Copy } from "lucide-react";
import { getStockName } from "@/features/mypage/model/types";
import InfiniteScrollList from "./InfiniteScrollList";
import { mockCashBalanceMSW, mockHoldingsMSW } from "../model/mockData";

function AssetsTab() {
  // 목업 데이터 직접 사용
  const cashBalance = mockCashBalanceMSW;
  const holdings = { Out: mockHoldingsMSW };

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
        <InfiniteScrollList
          items={holdings?.Out || []}
          itemsPerPage={8}
          className="space-y-3"
          renderItem={(stock, index) => {
            const profit = stock.price - stock.avgPrice;
            const isProfit = stock.changePercent >= 0;
            
            return (
              <div
                key={index}
                className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
              >
                <div>
                  <div className="font-medium text-gray-900">{getStockName(stock.stockCode)}</div>
                  <div className="text-sm text-gray-500">{stock.qty}주</div>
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
      </div>
    </div>
  );
}

export default AssetsTab;
