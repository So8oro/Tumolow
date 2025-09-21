import { Suspense } from 'react';
import { useParams } from 'react-router-dom';
import HighchartsStockChart from '@/widgets/stockChart/ui/HighchartsStockChart';
import RealtimeStockChart from '@/widgets/stockChart/ui/RealtimeStockChart';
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
        {/* 차트 섹션 - 두 개의 차트를 나란히 배치 */}
        <div className="mb-4 flex gap-4">
          <div className="flex-1">
            <Suspense fallback={<StockChartSkeleton />}>
              <HighchartsStockChart stockCode={stockCode} />
            </Suspense>
          </div>
          {/* <div className="flex-1">
            <Suspense fallback={<StockChartSkeleton />}>
              <RealtimeStockChart stockCode={stockCode} />
            </Suspense>
          </div> */}
        </div>

        {/* 호가/체결정보 섹션 */}
        <StockDetailSection
          width="full"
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
