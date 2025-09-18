import { Suspense } from 'react';
import { useParams } from 'react-router-dom';
import HighchartsStockChart from '@/widgets/stockChart/ui/HighchartsStockChart';
import StockMetadata from '@/widgets/stockMetadata/ui';
import StockMetadataSkeleton from '@/widgets/stockMetadata/ui/Skeleton';
import StockChartSkeleton from '@/widgets/stockChart/ui/Skeleton';
import OrderBookWidget from '@/widgets/orderBook';
import StockDetailLayout from '../ui/StockDetailLayout';
import StockDetailHeader from '../ui/StockDetailHeader';
import StockDetailContent from '../ui/StockDetailContent';
import StockDetailSection from '../ui/StockDetailSection';

export default function StockDetailPage() {
  const params = useParams();
  const stockCode = params.stockCode as string;

  return (
    <StockDetailLayout>
      <StockDetailHeader>
        <Suspense fallback={<StockMetadataSkeleton />}>
          <StockMetadata stockCode={stockCode} />
        </Suspense>
      </StockDetailHeader>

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
          <OrderBookWidget stockCode={stockCode} />
        </StockDetailSection>
      </StockDetailContent>
    </StockDetailLayout>
  );
}
