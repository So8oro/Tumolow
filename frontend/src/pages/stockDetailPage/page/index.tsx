import { Suspense } from 'react';
import { useParams } from 'react-router-dom';
import HighchartsStockChart from '@/widgets/stockChart/ui/HighchartsStockChart';
import RealtimeStockChart from '@/widgets/stockChart/ui/RealtimeStockChart';
import StockMetadata from '@/widgets/stockMetadata/ui';
import StockMetadataSkeleton from '@/widgets/stockMetadata/ui/Skeleton';
import StockChartSkeleton from '@/widgets/stockChart/ui/Skeleton';
import OrderBookWidget from '@/widgets/orderBook';
import { TradeExecutionContainer } from '@/widgets/tradeExecution';
import { OrderForm } from '@/widgets/order';
import { useStockMetadata } from '@/entities/stock/model/hooks';
import StockDetailLayout from '../ui/StockDetailLayout';
import StockDetailHeader from '../ui/StockDetailHeader';
import StockDetailContent from '../ui/StockDetailContent';
import StockDetailSection from '../ui/StockDetailSection';

export default function StockDetailPage() {
  const params = useParams();
  const stockCode = params.stockCode as string;
  const { data: stock, isLoading } = useStockMetadata(stockCode);

  const handleOrderSuccess = (order: any) => {
    console.log('주문 성공:', order);
    // 여기에 주문 성공 후 처리 로직 추가 (예: 토스트 메시지, 주문 내역 업데이트 등)
  };

  if (isLoading) {
    return (
      <StockDetailLayout>
        <StockDetailHeader>
          <StockMetadataSkeleton />
        </StockDetailHeader>
        <StockDetailContent>
          <StockChartSkeleton />
        </StockDetailContent>
      </StockDetailLayout>
    );
  }

  return (
    <StockDetailLayout>
      {/* 헤더 - 메타데이터 */}
      <StockDetailHeader>
        <StockMetadata stockCode={stockCode} />
      </StockDetailHeader>

      {/* 메인 컨텐츠 - 차트와 호가/체결정보/주문 */}
      <StockDetailContent>
        {/* 차트 섹션 */}
        <div className="mb-4 flex gap-4">
          <div className="flex-1">
            <HighchartsStockChart stockCode={stockCode} />
          </div>
        </div>

        {/* 호가/체결정보/주문 섹션 */}
        <div className="flex gap-4">
          {/* 호가/체결정보 섹션 */}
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

          {/* 주문 섹션 */}
          <StockDetailSection
            width="quarter"
            padding={true}
            testId="stock-detail-section-order"
          >
            <OrderForm
              stockCode={stockCode}
              currentPrice={stock?.price || 0}
              onOrderSuccess={handleOrderSuccess}
              className="h-full"
            />
          </StockDetailSection>
        </div>
      </StockDetailContent>
    </StockDetailLayout>
  );
}
