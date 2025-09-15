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
    <main
      aria-label="주식 상세 페이지"
      className="bg-background border-border rounded-lg border p-4"
    >
      <Suspense fallback={<StockMetadataSkeleton />}>
        <StockMetadata stockCode={stockCode} />
      </Suspense>
      <div className="flex items-center gap-2">
        <button className="text-muted-foreground flex items-center gap-1 px-2 py-1 text-sm">
          <Maximize2 className="mr-1 inline h-4 w-4" />
          차트 크게 보기
        </button>
        <button className="text-muted-foreground flex items-center gap-1 px-2 py-1 text-sm">
          <Heart className="mr-1 inline h-4 w-4" />
          관심 종목
        </button>
      </div>
      <Suspense fallback={<StockChartSkeleton />}>
        <StockChart stockCode={stockCode} />
      </Suspense>
    </main>
  );
}
