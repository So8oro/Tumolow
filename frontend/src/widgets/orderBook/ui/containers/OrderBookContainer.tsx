import { useMemo, useRef, useState, useCallback, useEffect } from 'react';
import OrderBook from '@/widgets/orderBook/ui/OrderBook';
import { OrderBookRowData } from '@/entities/stock/model/orderBookTypes';
import { getBasePrice } from '@/shared/lib/orderBookUtils';
import { useOrderBook } from '@/entities/stock/model/orderBookHooks';
import { isMarketClosed, getMarketCloseMessage } from '@/shared/lib/marketUtils';

interface OrderBookContainerProps {
  stockCode: string;
}

const OrderBookContainer: React.FC<OrderBookContainerProps> = ({
  stockCode,
}) => {
  const { data, isLoading, error } = useOrderBook(stockCode);

  console.log('호가창 컨테이너 렌더링:', {
    stockCode,
    isLoading,
    error: error?.message,
    hasData: !!data,
    dataKeys: data ? Object.keys(data) : [],
  });

  const rows: OrderBookRowData[] = useMemo(() => {
    if (!data || !data.Ask || !data.Buy) {
      console.log('호가창 데이터 없음:', {
        data,
        hasAsk: !!data?.Ask,
        hasBuy: !!data?.Buy,
      });
      return [];
    }

    const ask = Object.entries<any>(data.Ask)
      .map(([key, v]) => ({
        key: `ask-${key}`,
        side: 'ask' as const,
        ...v,
      }))
      .filter(row => row.price >= 0); // price가 0인 행 제외

    const bid = Object.entries<any>(data.Buy)
      .map(([key, v]) => ({
        key: `bid-${key}`,
        side: 'bid' as const,
        ...v,
      }))
      .filter(row => row.price >= 0); // price가 0인 행 제외

    const allRows = [...ask, ...bid].sort((a, b) => b.price - a.price);
    console.log('호가창 행 데이터 생성:', {
      askCount: ask.length,
      bidCount: bid.length,
      totalRows: allRows.length,
      sampleRows: allRows.slice(0, 3),
    });

    return allRows;
  }, [data]);

  const { maxAsk, maxBid } = useMemo(() => {
    const asks = rows.filter(r => r.side === 'ask').map(r => r.qty);
    const bids = rows.filter(r => r.side === 'bid').map(r => r.qty);
    return {
      maxAsk: Math.max(1, ...(asks.length ? asks : [1])),
      maxBid: Math.max(1, ...(bids.length ? bids : [1])),
    };
  }, [rows]);

  const { totalAsk, totalBuy } = useMemo(
    () => ({
      totalAsk: rows
        .filter(r => r.side === 'ask')
        .reduce((s, r) => s + r.qty, 0),
      totalBuy: rows
        .filter(r => r.side === 'bid')
        .reduce((s, r) => s + r.qty, 0),
    }),
    [rows],
  );

  const basePrice = getBasePrice(data);

  const scrollRef = useRef<HTMLDivElement | null>(null);
  const [dragging, setDragging] = useState(false);
  const startY = useRef(0);
  const startTop = useRef(0);
  const hasInitializedScroll = useRef(false);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el || hasInitializedScroll.current) return;

    const scrollHeight = el.scrollHeight;
    const clientHeight = el.clientHeight;
    const centerScrollTop = (scrollHeight - clientHeight) / 2;

    el.scrollTop = centerScrollTop;
    hasInitializedScroll.current = true;
  });

  const onPointerDown = useCallback((e: React.PointerEvent) => {
    const el = scrollRef.current;
    if (!el) return;
    setDragging(true);
    el.setPointerCapture(e.pointerId);
    startY.current = e.clientY;
    startTop.current = el.scrollTop;
    el.style.cursor = 'grabbing';
  }, []);

  const onPointerMove = useCallback(
    (e: React.PointerEvent) => {
      if (!dragging) return;
      const el = scrollRef.current;
      if (!el) return;
      const dy = e.clientY - startY.current;
      el.scrollTop = startTop.current - dy;
    },
    [dragging],
  );

  const endDrag = useCallback((e?: React.PointerEvent) => {
    const el = scrollRef.current;
    if (!el) return;
    setDragging(false);
    if (e) el.releasePointerCapture(e.pointerId);
    el.style.cursor = 'grab';
  }, []);

  if (isLoading) {
    const marketClosed = isMarketClosed();
    const marketCloseMessage = getMarketCloseMessage();

    if (marketClosed) {
      return (
        <div className="flex h-full flex-col overflow-hidden rounded-2xl bg-white shadow-sm border border-gray-300">
          <div className="border-b border-gray-100 bg-white px-4 py-3">
            <h3 className="text-[15px] font-semibold text-gray-900">
              호가 정보
            </h3>
          </div>
          <div className="flex h-full items-center justify-center">
            <div className="text-center">
              <div className="mb-2 text-2xl">🔒</div>
              <div className="text-lg font-semibold text-gray-600">
                {marketCloseMessage}
              </div>
              <div className="text-sm text-gray-500">
                다음 거래일 오전 9시에 다시 시작됩니다
              </div>
            </div>
          </div>
        </div>
      );
    }

    return (
      <div className="flex h-full flex-col overflow-hidden rounded-2xl bg-white shadow-sm border border-gray-300">
        <div className="flex h-full items-center justify-center">
          <div className="text-gray-500">데이터를 불러오는 중...</div>
        </div>
      </div>
    );
  }

  if (error) {
    // 에러가 발생했을 때 장마감 시간인지 확인
    const marketClosed = isMarketClosed();
    const marketCloseMessage = getMarketCloseMessage();
    
    return (
      <div className="flex h-full flex-col overflow-hidden rounded-2xl bg-white shadow-sm border border-gray-300">
        <div className="border-b border-gray-100 bg-white px-4 py-3">
          <h3 className="text-[15px] font-semibold text-gray-900">
            호가 정보
          </h3>
        </div>
        <div className="flex h-full items-center justify-center">
          {marketClosed ? (
            <div className="text-center">
              <div className="mb-2 text-2xl">🔒</div>
              <div className="text-lg font-semibold text-gray-600">
                {marketCloseMessage}
              </div>
              <div className="text-sm text-gray-500">
                다음 거래일 오전 9시에 다시 시작됩니다
              </div>
            </div>
          ) : (
            <div className="text-red-500">데이터를 불러오는데 실패했습니다.</div>
          )}
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="flex h-full flex-col overflow-hidden rounded-2xl bg-white shadow-sm border border-gray-300">
        <div className="border-b border-gray-100 bg-white px-4 py-3">
          <h3 className="text-[15px] font-semibold text-gray-900">
            호가 정보
          </h3>
        </div>
        <div className="flex h-full items-center justify-center">
          <div className="text-gray-500">데이터가 없습니다.</div>
        </div>
      </div>
    );
  }

  return (
    <OrderBook
      rows={rows}
      totalAsk={totalAsk}
      totalBuy={totalBuy}
      basePrice={basePrice}
      maxAsk={maxAsk}
      maxBid={maxBid}
      scrollRef={scrollRef as React.RefObject<HTMLDivElement>}
      dragging={dragging}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onPointerLeave={() => dragging && endDrag()}
    />
  );
};

export default OrderBookContainer;
