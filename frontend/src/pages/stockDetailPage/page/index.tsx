import { Suspense } from 'react';
import { useParams } from 'react-router-dom';
import HighchartsStockChart from '@/widgets/stockChart/ui/HighchartsStockChart';
import StockMetadata from '@/widgets/stockMetadata/ui';
import StockMetadataSkeleton from '@/widgets/stockMetadata/ui/Skeleton';
import StockChartSkeleton from '@/widgets/stockChart/ui/Skeleton';
import OrderBookWidget from '@/widgets/orderBook';
import { TradeExecutionContainer } from '@/widgets/tradeExecution';
import StockDetailLayout from '../ui/StockDetailLayout';
import StockDetailHeader from '../ui/StockDetailHeader';
import StockDetailContent from '../ui/StockDetailContent';
import StockDetailSection from '../ui/StockDetailSection';

export default function StockDetailPage() {
  const params = useParams();
  const stockCode = params.stockCode as string;

  return (
    <StockDetailLayout>
      {/* 헤더 - 메타데이터 */}
      <StockDetailHeader>
        <Suspense fallback={<StockMetadataSkeleton />}>
          <StockMetadata stockCode={stockCode} />
        </Suspense>
      </StockDetailHeader>

      {/* 메인 컨텐츠 - 차트와 호가/체결정보 */}
      <StockDetailContent>
        <StockDetailSection width="half" testId="stock-detail-section-half">
          <Suspense fallback={<StockChartSkeleton />}>
            <HighchartsStockChart stockCode={stockCode} />
          </Suspense>
        </StockDetailSection>

        <StockDetailSection
          width="quarter"
          padding={false}
          testId="stock-detail-section-quarter"
        >
          <div className="flex h-full flex-col gap-4">
            <div className="h-1/2 min-h-0">
              <OrderBookWidget stockCode={stockCode} />
            </div>
            <div className="h-1/2 min-h-0">
              <TradeExecutionContainer stockCode={stockCode} />
            </div>
          </div>
        </StockDetailSection>
      </StockDetailContent>
    </StockDetailLayout>
  );
}
