import { useNavigate } from 'react-router-dom';
import { getCompanyName } from '@/entities/stock/model/masterFile';
import {
  calculateStockProfit,
  getProfitColorClass,
} from '@/entities/asset/lib/assetUtils';
import {
  formatCurrencyWithUnit,
  formatProfit,
} from '@/entities/asset/lib/formatUtils';
import { getLogo } from '@/shared/lib/logoLoader';

interface StockItemProps {
  stockCode: string;
  price: number;
  avgPrice: number;
  qty: number;
  changePercent: number;
  isLoading?: boolean;
  className?: string;
}

function StockItem({
  stockCode,
  price,
  avgPrice,
  qty,
  changePercent,
  isLoading = false,
  className = '',
}: StockItemProps) {
  const navigate = useNavigate();
  const companyName = getCompanyName(stockCode);
  const profit = calculateStockProfit(price, avgPrice);
  const isProfit = changePercent >= 0;
  const profitColorClass = getProfitColorClass(changePercent, true);

  const handleClick = () => {
    navigate(`/stockDetail/${stockCode}`);
  };

  if (isLoading) {
    return (
      <div
        className={`flex items-center justify-between rounded-lg bg-gray-50 p-3 ${className}`}
      >
        <div className="flex items-center space-x-3">
          <div className="h-10 w-10 animate-pulse rounded-lg bg-gray-200" />
          <div>
            <div className="mb-2 h-4 w-20 animate-pulse rounded bg-gray-200" />
            <div className="h-3 w-12 animate-pulse rounded bg-gray-200" />
          </div>
        </div>
        <div className="text-right">
          <div className="mb-2 h-4 w-16 animate-pulse rounded bg-gray-200" />
          <div className="h-3 w-20 animate-pulse rounded bg-gray-200" />
        </div>
      </div>
    );
  }

  return (
    <div
      className={`flex cursor-pointer items-center justify-between rounded-lg bg-gray-50 p-3 transition-colors hover:bg-gray-100 ${className}`}
      onClick={handleClick}
    >
      <div className="flex items-center space-x-3">
        <div className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-lg border border-gray-200 bg-white">
          <img
            src={getLogo(stockCode)}
            alt={`${companyName} 로고`}
            className="h-full w-full object-cover"
            onError={e => {
              const target = e.target as HTMLImageElement;
              target.style.display = 'none';
              target.parentElement!.innerHTML = `<span class="text-xs text-gray-500 font-medium">${stockCode}</span>`;
            }}
          />
        </div>
        <div>
          <div className="font-medium text-gray-900">{companyName}</div>
          <div className="text-sm text-gray-500">{qty}주</div>
        </div>
      </div>
      <div className="text-right">
        <div className="font-medium text-gray-900">
          {formatCurrencyWithUnit(price)}
        </div>
        <div className={`text-sm ${profitColorClass}`}>
          {formatProfit(profit, changePercent, 1)}
        </div>
      </div>
    </div>
  );
}

export default StockItem;
