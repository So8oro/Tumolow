import { useState } from 'react';
import { useStockMetadata } from '@/entities/stock/model/hooks';
import { masterFileMap } from '@/entities/stock/model/masterFile';
import DataState from '@/shared/ui/DataState';
import StockMetadataSkeleton from '@/widgets/stockMetadata/ui/Skeleton';

interface StockMetadataProps {
  stockCode: string;
}

function StockMetadata({ stockCode }: StockMetadataProps) {
  const [timeframe, setTimeframe] = useState('1분');
  const { data: stock, isLoading, error } = useStockMetadata(stockCode);
  const companyName = masterFileMap[stockCode];
  const timeframes = ['1분', '일', '주', '월', '년'];
  return (
    <section aria-label="주식 메타데이터">
      <DataState
        isLoading={isLoading}
        error={error}
        loadingFallback={<StockMetadataSkeleton />}
      >
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <img
                className="h-12 w-12 rounded-md"
                src={`/companyLogos/${stockCode}.png`}
                alt={companyName}
                onError={e => {
                  (e.currentTarget as HTMLImageElement).src =
                    '/companyMock.png';
                }}
              />
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-foreground font-medium">
                    {companyName}
                  </span>
                  <span className="text-text-gray">{stock?.stockCode}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-foreground text-xl font-bold">
                    {stock?.price}원
                  </span>
                  <span className="text-text-gray text-sm">
                    지난 장마감대비
                  </span>
                  <span
                    className={`text-sm ${stock?.changeRate && stock?.changeRate >= 0 ? 'text-red-500' : 'text-blue-500'}`}
                  >
                    {stock?.change && stock?.changeRate >= 0 ? '+' : ''}
                    {stock?.change}원 (
                    {stock?.changeRate && stock?.changeRate >= 0 ? '+' : ''}
                    {stock?.changeRate}%)
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="mb-4 flex items-center justify-between">
          <div className="flex gap-2">
            {timeframes.map(tf => (
              <button
                key={tf}
                className={`rounded px-3 py-1 text-sm ${
                  timeframe === tf
                    ? 'bg-muted text-foreground'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
                onClick={() => setTimeframe(tf)}
              >
                {tf}
              </button>
            ))}
          </div>
        </div>
      </DataState>
    </section>
  );
}

export default StockMetadata;
