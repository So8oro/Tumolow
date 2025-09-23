import { getCompanyName } from '@/entities/stock/model/masterFile';
import type { StockDetail } from '@/widgets/realtimechart/model/realtimechartTypes';
import InterestHeart from '@/entities/interestStock/ui/InterestHeart';

interface StockTableProps {
  stocks: StockDetail[];
  selectedTab: string;
  currentPage: number;
  itemsPerPage: number;
  onStockClick: (stock: StockDetail) => void;
  onFavoriteClick?: (stock: StockDetail) => void;
  interestStockCodes?: string[];
}

export function StockTable({ 
  stocks, 
  selectedTab, 
  currentPage,
  itemsPerPage,
  onStockClick, 
  onFavoriteClick,
  interestStockCodes = []
}: StockTableProps) {
  const isThreeColumns = selectedTab === '거래대금' || selectedTab === '거래량';
  
  const changeHeaderLabel = selectedTab === '급상승' 
    ? '등락률 높은 순' 
    : selectedTab === '급하락' 
    ? '등락률 낮은 순' 
    : '등락률';

  return (
    <table className="w-full table-fixed min-w-[600px]" aria-label="주식 데이터">
      {isThreeColumns ? (
        <colgroup>
          <col style={{ width: '35%' }} />
          <col style={{ width: '20%' }} />
          <col style={{ width: '20%' }} />
          <col style={{ width: '25%' }} />
        </colgroup>
      ) : (
        <colgroup>
          <col style={{ width: '50%' }} />
          <col style={{ width: '25%' }} />
          <col style={{ width: '25%' }} />
        </colgroup>
      )}
      <thead>
        <tr className="border-b border-gray-100">
          <th className="text-left py-2 px-3 text-xs font-semibold text-gray-600">종목</th>
          <th className="text-right py-2 px-3 text-xs font-semibold text-gray-600">현재가</th>
          <th className={`text-right py-2 px-3 text-xs font-semibold ${
            selectedTab === '급상승' || selectedTab === '급하락' ? 'text-blue-600' : 'text-gray-600'
          }`}>
            {changeHeaderLabel}
          </th>
          {selectedTab === '거래대금' && (
            <th className="text-right py-2 px-3 text-xs font-semibold text-blue-600">거래대금 많은 순</th>
          )}
          {selectedTab === '거래량' && (
            <th className="text-right py-2 px-3 text-xs font-semibold text-blue-600">거래량 많은 순</th>
          )}
        </tr>
      </thead>
      <tbody>
        {stocks.map((stock: StockDetail, index: number) => (
          <tr 
            key={stock.stockCode}
            className="hover:bg-gray-50 transition-colors cursor-pointer border-b border-gray-50"
            onClick={() => onStockClick(stock)}
          >
            {/* 종목명 */}
            <td className="py-4 px-3">
              <div className="flex items-center space-x-2">
                {/* 종목 즐겨찾기 버튼 */}
                <div onClick={(e) => e.stopPropagation()}>
                  <InterestHeart
                    stockName={getCompanyName(stock.stockCode) || stock.name || stock.stockCode}
                    isInterestStock={interestStockCodes.includes(stock.stockCode)}
                    onClick={() => onFavoriteClick?.(stock)}
                    className="w-3.5 h-3.5"
                  />
                </div>
                {/* 순위 */}
                <span className="text-gray-500 text-xs font-medium w-5 text-center">
                  {(currentPage - 1) * itemsPerPage + index + 1}
                </span>
                {/* 종목 아이콘 */}
                <div className="w-6 h-6 rounded-md flex items-center justify-center overflow-hidden bg-gray-100">
                  <img 
                    src={`/src/assets/companyLogos/${stock.stockCode}.png`} 
                    alt={stock.name} 
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      target.style.display = 'none';
                      const companyName = getCompanyName(stock.stockCode) || stock.name || '?';
                      const firstChar = companyName.charAt(0);
                      target.parentElement!.innerHTML = `<span class="text-gray-500 text-xs font-bold">${firstChar}</span>`;
                    }}
                  />
                </div>
                {/* 종목명 */}
                <span className="font-semibold text-gray-900 text-sm">
                  {getCompanyName(stock.stockCode) || stock.name || stock.stockCode}
                </span>
              </div>
            </td>
            {/* 현재가와 등락률은 필수적으로 나옴 */}
            <td className="text-right py-4 px-3 font-bold text-sm">
              <PriceDisplay price={stock.price} changeRate={stock.changeRate} />
            </td>
            <td className="text-right py-4 px-3 font-bold text-sm">
              <ChangeRateDisplay changeRate={stock.changeRate} />
            </td>
            {/* 조건부 렌더링 */}
            {selectedTab === '거래대금' && (
              <td className="text-right py-4 px-3 font-semibold text-gray-700 text-sm">
                <TradingAmountDisplay price={stock.price} volume={stock.volume} />
              </td>
            )}
            {selectedTab === '거래량' && (
              <td className="text-right py-4 px-3 font-semibold text-gray-700 text-sm">
                <VolumeDisplay volume={stock.volume} />
              </td>
            )}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

// 가격 표시 컴포넌트
function PriceDisplay({ price, changeRate }: { price: number; changeRate: number }) {
  const formattedPrice = new Intl.NumberFormat("ko-KR").format(price) + "원";
  const isPositive = changeRate > 0;
  
  return (
    <span className={isPositive ? "text-red-500" : "text-blue-500"}>
      {formattedPrice}
    </span>
  );
}

// 등락률 표시 컴포넌트
function ChangeRateDisplay({ changeRate }: { changeRate: number }) {
  const formattedChange = changeRate.toFixed(2);
  const isPositive = changeRate > 0;
  
  return (
    <span className={isPositive ? "text-red-500" : "text-blue-500"}>
      {isPositive ? "+" : ""}
      {formattedChange}%
    </span>
  );
}

// 거래량 표시 컴포넌트
function VolumeDisplay({ volume }: { volume: number }) {
  return <span>{volume.toLocaleString()}주</span>;
}

// 거래대금 표시 컴포넌트
function TradingAmountDisplay({ price, volume }: { price: number; volume: number }) {
  const amount = price * volume;
  const amountInHundredMillion = amount / 100000000;
  return <span>{amountInHundredMillion.toFixed(0)}억원</span>;
}

