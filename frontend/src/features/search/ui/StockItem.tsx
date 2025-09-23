import type { StockItemProps } from '../model/types';
import { formatPrice, formatChangeRate, getChangeRateColorClass } from '../lib/searchUtils';
import { getLogo } from '@/shared/lib/logoLoader';

const StockItem = ({ stock, isSelected, onClick, showPrice = true }: StockItemProps) => {
  return (
    <div
      onClick={() => onClick(stock)}
      className={`p-4 rounded-xl cursor-pointer hover:bg-gray-50 transition-all duration-200 border border-transparent hover:border-gray-200 ${
        isSelected ? 'bg-blue-50 border-blue-200 shadow-sm' : ''
      }`}
    >
      <div className="flex items-center gap-4">
        <div className="relative">
          <img
            src={getLogo(stock.stockCode)}
            alt={stock.companyName}
            className="w-10 h-10 rounded-lg object-cover border border-gray-100"
            onError={(e) => {
              (e.target as HTMLImageElement).style.display = 'none';
            }}
          />
          {!stock.price && (
            <div className="absolute inset-0 bg-gray-100 rounded-lg flex items-center justify-center">
              <span className="text-xs text-gray-400">?</span>
            </div>
          )}
        </div>
        <div className="flex-1 min-w-0">
          <div className="font-semibold text-gray-900 truncate">{stock.companyName}</div>
          <div className="text-sm text-gray-500">{stock.stockCode}</div>
        </div>
        {showPrice && stock.price && stock.changeRate !== undefined && (
          <div className="text-right flex-shrink-0">
            <div className="font-semibold text-gray-900">
              {formatPrice(stock.price)}
            </div>
            <div className={`text-sm font-medium ${getChangeRateColorClass(stock.changeRate)}`}>
              {formatChangeRate(stock.changeRate)}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default StockItem;
