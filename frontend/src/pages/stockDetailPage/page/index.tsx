import { Suspense } from 'react';
import { Maximize2, Heart } from 'lucide-react';
import { useParams } from 'react-router-dom';
import StockChart from '@/widgets/stockChart/ui';
import StockMetadata from '@/widgets/stockMetadata/ui';
import StockMetadataSkeleton from '@/widgets/stockMetadata/ui/Skeleton';
import StockChartSkeleton from '@/widgets/stockChart/ui/Skeleton';

export default function StockDetailPage() {
  const params = useParams();
  const stockCode = params.stockCode as string;
  return (
    <main aria-label="주식 상세 페이지" className="bg-gray-100 p-4">
      <Suspense fallback={<StockMetadataSkeleton />}>
        <StockMetadata stockCode={stockCode} />
      </Suspense>
      <Suspense fallback={<StockChartSkeleton />}>
        <StockChart stockCode={stockCode} />
      </Suspense>
    </main>
  );
}
