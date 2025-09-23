import { useState } from 'react';
import { useStockMetadata } from '@/entities/stock/model/hooks';
import { getCompanyName } from '@/entities/stock/model/masterFile';
import { getLogo } from '@/shared/lib/logoLoader';

interface StockMetadataProps {
  stockCode: string;
}

function StockMetadata({ stockCode }: StockMetadataProps) {
  const { data: stock } = useStockMetadata(stockCode);
  const companyName = getCompanyName(stockCode);
  return (
    <section aria-label="주식 메타데이터">
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <img
              className="h-12 w-12 rounded-md"
              src={getLogo(stockCode)}
              alt={companyName}
              onError={e => {
                (e.currentTarget as HTMLImageElement).src = '/companyMock.png';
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
                <span className="text-text-gray text-sm">지난 장마감대비</span>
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
    </section>
  );
}

export default StockMetadata;
