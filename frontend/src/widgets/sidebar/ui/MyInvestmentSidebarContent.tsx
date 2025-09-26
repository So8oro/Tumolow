import SidebarStock from '@/widgets/sidebar/ui/SidebarStock';
import { SidebarStockData } from '@/widgets/sidebar/model/constants';
import { useState } from 'react';
import { getCompanyName } from '@/entities/stock/model/masterFile';
import { SidebarContentLabel } from '@/widgets/sidebar/model/useSidebarStore';
import clsx from 'clsx';
import Sign from '@/shared/ui/Sign';
import { useHoldings } from '@/entities/asset/model/hooks';
import { HoldingItem } from '@/entities/asset/model/types';
import LoginPrompt from '@/shared/ui/LoginPrompt';
import useUserStore from '@/entities/user/model/useUserStore';
import { useCashBalance } from '@/entities/asset/model/hooks';

function MyInvestmentSidebarContent() {
  const nickname = useUserStore(state => state.nickname);
  if (nickname === '') {
    return (
      <LoginPrompt
        title="로그인이 필요합니다"
        description="내 투자 종목을 확인하려면 로그인해주세요."
        className="h-full bg-[#F6F7F9]"
      />
    );
  }

  const { data } = useHoldings();
  const { data: cashBalanceData } = useCashBalance();
  const [isShowPrice, setIsShowPrice] = useState(true);
  const cashAmount = cashBalanceData?.cashBalance;
  const handleTogglePrice = () => {
    setIsShowPrice(prev => !prev);
  };

  const totalEvaluationAmount =
    data?.Out?.reduce(
      (acc, stock: HoldingItem) => acc + stock.price * stock.qty,
      0,
    ) || 0;
  const totalProfit =
    data?.Out?.reduce(
      (acc, stock: HoldingItem) =>
        acc + (stock.price - stock.avgPrice) * stock.qty,
      0,
    ) || 0;
  const totalProfitRate = (totalProfit / totalEvaluationAmount) * 100 || 0;

  const MyInvestmentStockData: SidebarStockData[] = (data?.Out || []).map(
    (stock: HoldingItem) => {
      const baseData = {
        stockCode: stock.stockCode,
        stockName: getCompanyName(stock.stockCode),
        stockPrice: isShowPrice
          ? Math.abs(stock.price)
          : Math.abs(stock.avgPrice * stock.qty),
      };

      // 평단가 모드일 때는 변동정보를 포함하지 않음
      if (isShowPrice) {
        return baseData;
      }

      const change = (stock.price - stock.avgPrice) * stock.qty;
      const changeRate = (change / stock.avgPrice) * stock.qty * 100;

      return {
        ...baseData,
        stockChange: Math.abs(change),
        stockChangeRate: Math.abs(changeRate).toFixed(1),
        isDown: change < 0,
      };
    },
  );
  return (
    <div
      role="region"
      aria-label={`${SidebarContentLabel.myInvestment}`}
      className="h-full space-y-1 bg-[#F6F7F9] p-4"
    >
      <div className="mb-6 flex items-center gap-3 border-b border-gray-200 pb-4">
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-r from-emerald-500 to-teal-500">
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
              d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1"
            />
          </svg>
        </div>
        <div className="flex-1">
          <h2 className="text-lg font-semibold text-gray-800">내 투자</h2>
          <p className="text-sm text-gray-500">내 투자 종목을 관리해보세요</p>
        </div>
      </div>

      <div className="mb-4 flex">
        <div className="flex justify-end rounded border border-black">
          <button
            type="button"
            onClick={handleTogglePrice}
            className="flex items-center text-xs"
            aria-pressed={isShowPrice}
          >
            <span
              className={`rounded-l-none px-2 py-1 transition-colors ${
                isShowPrice
                  ? 'bg-blue-500 font-bold text-white'
                  : 'text-muted-foreground'
              }`}
            >
              현재가
            </span>

            <span
              className={`rounded-r-none px-2 py-1 transition-colors ${
                !isShowPrice
                  ? 'bg-blue-500 font-bold text-white'
                  : 'text-muted-foreground'
              }`}
            >
              평가금
            </span>
          </button>
        </div>
      </div>

      <div className="bg-muted/50 mb-4 rounded-lg p-3">
        <div className="mb-2 flex items-center justify-between">
          <span className="text-muted-foreground text-sm">총 평가금액</span>
          <span className="text-foreground font-semibold">
            {totalEvaluationAmount.toLocaleString()}원
          </span>
        </div>
        <div className="mb-2 flex items-center justify-between">
          <span className="text-muted-foreground text-sm">내 예수금</span>
          <span className="text-foreground font-semibold">
            {cashAmount?.toLocaleString() ?? '-'}원
          </span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-muted-foreground text-sm">총 수익률</span>
          <span
            className={clsx(
              'flex items-center gap-1 font-semibold',
              totalProfit > 0 ? 'text-red-500' : 'text-blue-500',
            )}
          >
            <Sign type={totalProfit < 0 ? 'minus' : 'plus'} />{' '}
            {Math.abs(totalProfit).toLocaleString()}원 (
            {totalProfitRate.toFixed(1)}
            %)
          </span>
        </div>
      </div>

      <div aria-label="내 투자 종목 리스트">
        {MyInvestmentStockData.map((stock: SidebarStockData) => (
          <div
            key={stock.stockCode}
            className="flex items-center justify-between gap-3"
          >
            <SidebarStock sidebarStockData={stock} />
          </div>
        ))}
      </div>
    </div>
  );
}

export default MyInvestmentSidebarContent;
