import { Plus, Minus } from 'lucide-react';
import clsx from 'clsx';
import { SidebarStockData } from '@/widgets/sidebar/model/constants';

function SidebarStock({
  sidebarStockData,
  className,
}: {
  sidebarStockData: SidebarStockData;
  className?: string;
}) {
  const { stockName, stockPrice, stockChange, stockChangeRate, isDown } =
    sidebarStockData;

  const formattedPrice =
    typeof stockPrice === 'number'
      ? new Intl.NumberFormat('ko-KR').format(stockPrice)
      : stockPrice;

  const sign = isDown ? (
    <Minus className="h-2 w-2" aria-hidden />
  ) : (
    <Plus className="h-2 w-2" aria-hidden />
  );

  return (
    <div
      className={clsx(
        'hover:bg-accent/50 flex w-full items-center justify-around gap-3 rounded-md px-2 py-2 transition-colors',
        className,
      )}
    >
      <div className="flex items-center justify-between gap-3">
        <img src="/some-image.png" alt={stockName} className="h-8 w-8" />
        <span
          aria-label={stockName}
          className="text-foreground truncate font-medium text-nowrap"
        >
          {stockName}
        </span>
      </div>

      <div className="flex items-center gap-3 p-2">
        <div className="text-right leading-tight">
          <span
            aria-label={`${stockName} 가격`}
            className="text-foreground font-mono font-semibold tabular-nums"
          >
            {formattedPrice}원
          </span>
          <div
            className={clsx(
              'flex items-center justify-end font-mono text-xs tabular-nums md:text-sm',
              isDown ? 'text-blue-600' : 'text-red-500',
            )}
          >
            {sign}
            <span className="mr-1 text-nowrap" aria-label={`${stockName} 변동`}>
              {stockChange}원
            </span>
            ({sign}
            <span aria-label={`${stockName} 변동률`}>{stockChangeRate}%</span>)
          </div>
        </div>
      </div>
    </div>
  );
}

export default SidebarStock;
