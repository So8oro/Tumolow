import { useInterestStock } from '@/entities/interestStock/model/hooks';
import SidebarStock from '@/widgets/sidebar/ui/SidebarStock';
import {
  MyInvestmentStock,
  SidebarStockData,
} from '@/widgets/sidebar/model/constants';
import { myInvestmentStockMock } from '@/widgets/sidebar/model/mocks';
import { useState } from 'react';
import { getCompanyName } from '@/entities/stock/model/masterFile';
import { SidebarContentLabel } from '@/widgets/sidebar/model/useSidebarStore';
import clsx from 'clsx';
import Sign from '@/shared/ui/Sign';
function MyInvestmentSidebarContent() {
  const { data } = useInterestStock();

  const [isShowPrice, setIsShowPrice] = useState(false);

  const handleTogglePrice = () => {
    setIsShowPrice(prev => !prev);
  };

  const totalEvaluationAmount = myInvestmentStockMock.reduce(
    (acc, stock) => acc + stock.price,
    0,
  );
  const totalProfit = myInvestmentStockMock.reduce(
    (acc, stock) => acc + stock.price - stock.avgPrice,
    0,
  );
  const totalProfitRate = (totalProfit / totalEvaluationAmount) * 100;

  const MyInvestmentStockData: SidebarStockData[] = myInvestmentStockMock.map(
    (stock: MyInvestmentStock) => {
      return {
        stockCode: stock.stockCode,
        stockName: getCompanyName(stock.stockCode),
        stockPrice: isShowPrice
          ? Math.abs(stock.price)
          : Math.abs(stock.avgPrice),
        stockChange: Math.abs(stock.price - stock.avgPrice),
        stockChangeRate: (
          (stock.price - stock.avgPrice) /
          stock.avgPrice
        ).toFixed(1),
        isDown: stock.price < stock.avgPrice,
      };
    },
  );
  return (
    <div
      role="region"
      aria-label={`${SidebarContentLabel.myInvestment}`}
      className="space-y-1 p-4"
    >
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-foreground text-lg font-semibold">내 투자</h2>
      </div>

      <div className="mb-4 flex">
        <p className="text-muted-foreground flex-1 text-sm">
          내 투자 종목을 관리해보세요
        </p>
        <div className="flex justify-end">
          <button
            type="button"
            onClick={handleTogglePrice}
            className="flex items-center px-2 py-1 text-xs"
            aria-pressed={isShowPrice}
          >
            <span
              className={`transition-colors ${isShowPrice ? 'rounded-l bg-blue-500 px-2 py-1 font-bold text-white' : 'text-muted-foreground px-2 py-1'} `}
              style={{
                borderTopLeftRadius: '0.375rem',
                borderBottomLeftRadius: '0.375rem',
                borderTopRightRadius: 0,
                borderBottomRightRadius: 0,
              }}
            >
              현재가
            </span>
            <span
              className={`transition-colors ${!isShowPrice ? 'rounded-r bg-blue-500 px-2 py-1 font-bold text-white' : 'text-muted-foreground px-2 py-1'} `}
              style={{
                borderTopLeftRadius: 0,
                borderBottomLeftRadius: 0,
                borderTopRightRadius: '0.375rem',
                borderBottomRightRadius: '0.375rem',
              }}
            >
              평단가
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
        <div className="flex items-center justify-between">
          <span className="text-muted-foreground text-sm">총 수익률</span>
          <span
            className={clsx(
              'flex items-center gap-1 font-semibold',
              totalProfit > 0 ? 'text-red-500' : 'text-blue-500',
            )}
          >
            <Sign type={totalProfit < 0 ? 'minus' : 'plus'} />{' '}
            {totalProfit.toLocaleString()}원 ({totalProfitRate.toFixed(1)}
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
