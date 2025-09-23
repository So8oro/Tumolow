import clsx from 'clsx';
import { SidebarStockData } from '@/widgets/sidebar/model/constants';
import Sign from '@/shared/ui/Sign';
import { getLogo } from '@/shared/lib/logoLoader';
import { useNavigate } from 'react-router-dom';

function SidebarStock({
  sidebarStockData,
  className,
}: {
  sidebarStockData: SidebarStockData;
  className?: string;
}) {
  const navigate = useNavigate();
  const {
    stockName,
    stockPrice,
    stockChange,
    stockChangeRate,
    isDown,
    stockCode,
  } = sidebarStockData;

  const formattedPrice =
    typeof stockPrice === 'number'
      ? new Intl.NumberFormat('ko-KR').format(stockPrice)
      : stockPrice;

  const handleClick = () => {
    navigate(`/stockDetail/${stockCode}`);
  };

  return (
    <div
      className={clsx(
        'hover:bg-accent/50 flex w-full min-w-0 cursor-pointer items-center justify-between gap-3 rounded-md px-2 py-2 transition-colors',
        className,
      )}
      onClick={handleClick}
      role="button"
      tabIndex={0}
      onKeyDown={e => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleClick();
        }
      }}
    >
      <div className="flex items-center justify-between gap-3">
        <img
          src={getLogo(stockCode)}
          alt={stockName}
          className="h-8 w-8 rounded-full"
        />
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
          {stockChange !== undefined && stockChangeRate !== undefined && (
            <div
              className={clsx(
                'flex items-center justify-end font-mono text-xs tabular-nums md:text-sm',
                isDown ? 'text-blue-600' : 'text-red-500',
              )}
            >
              <Sign type={isDown ? 'minus' : 'plus'} />
              <span
                className="mr-1 text-nowrap"
                aria-label={`${stockName} 변동`}
              >
                {stockChange}원
              </span>
              (<Sign type={isDown ? 'minus' : 'plus'} />
              <span aria-label={`${stockName} 변동률`}>{stockChangeRate}%</span>
              )
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default SidebarStock;
