import React, {
  useMemo,
  useRef,
  useState,
  useCallback,
  useEffect,
} from 'react';
import { getOrderBookResponse } from '@/entities/stock/model/response';
import { Check, X } from 'lucide-react';

interface OrderBookProps {
  data: getOrderBookResponse;
}

const formatNumber = (n: number) => n.toLocaleString('ko-KR');
const getBasePrice = (data: any) =>
  data?.basePrice ?? data?.standard ?? data?.yesterday ?? 70000;

// NOTE: 사용자 매핑 유지(BID=red, ASK=blue)
const BID = { text: 'text-[#F04452]', bgSoft: 'bg-[#FFE8EA]' };
const ASK = { text: 'text-[#3182F6]', bgSoft: 'bg-[#E9F2FE]' };

type Row = {
  key: string;
  side: 'ask' | 'bid';
  price: number;
  qty: number;
};

const SectionHeader: React.FC<{ title: string; extra?: React.ReactNode }> = ({
  title,
  extra,
}) => (
  <div className="flex items-center justify-between px-4 py-3">
    <div className="flex items-center gap-3">
      <h3 className="text-[15px] font-semibold text-gray-900">{title}</h3>
      {extra}
    </div>
  </div>
);

/** 가운데 가격 전용 */
const PriceCenter: React.FC<{
  side: 'ask' | 'bid';
  price: number;
  basePrice: number;
}> = ({ side, price, basePrice }) => {
  const palette = side === 'ask' ? ASK : BID;
  const diffRate = ((price - basePrice) / basePrice) * 100;
  const sign = diffRate > 0 ? '+' : diffRate < 0 ? '' : '';
  return (
    <div className="flex flex-col items-center">
      <span className={`text-sm font-bold ${palette.text}`}>
        {formatNumber(price)}
      </span>
      <span className="text-[11px] font-medium text-gray-400">
        {sign}
        {diffRate.toFixed(2)}%
      </span>
    </div>
  );
};

/** 물량 텍스트 */
const QtyText: React.FC<{ side: 'ask' | 'bid'; qty: number }> = ({
  side,
  qty,
}) => {
  const palette = side === 'ask' ? ASK : BID;
  return (
    <span className={`text-sm font-semibold ${palette.text}`}>
      {formatNumber(qty)}
    </span>
  );
};

const OneLineRow: React.FC<{
  row: Row;
  basePrice: number;
  // 사이드별 최대값을 받아서 반쪽(=50%) 폭으로 스케일
  maxAsk: number;
  maxBid: number;
}> = ({ row, basePrice, maxAsk, maxBid }) => {
  const isAsk = row.side === 'ask';

  // 각 사이드의 최댓값을 100%로 보고, 화면 반쪽(50%)까지 확장
  const denom = isAsk ? Math.max(1, maxAsk) : Math.max(1, maxBid);
  const halfPct = Math.min(50, (row.qty / denom) * 50); // 0~50%

  return (
    <div className="relative">
      {/* 중앙 세로 가이드 */}
      <div className="pointer-events-none absolute top-0 left-1/2 h-full w-px -translate-x-1/2 bg-gray-100" />

      {/* ▶︎ 매도: 중앙에서 '왼쪽'으로 확장 (최대 50%) */}
      {isAsk && (
        <div
          className={[
            'absolute top-1 right-1/2 bottom-1',
            'transition-[width] duration-300 ease-out',
            ASK.bgSoft,
            'rounded-l-lg',
          ].join(' ')}
          style={{ width: `${halfPct}%` }}
          aria-hidden
        />
      )}

      {/* ▶︎ 매수: 중앙에서 '오른쪽'으로 확장 (최대 50%) */}
      {!isAsk && (
        <div
          className={[
            'absolute top-1 bottom-1 left-1/2',
            'transition-[width] duration-300 ease-out',
            BID.bgSoft,
            'rounded-r-lg',
          ].join(' ')}
          style={{ width: `${halfPct}%` }}
          aria-hidden
        />
      )}

      {/* 내용: 좌(ASK 수량) - 중앙(가격) - 우(BID 수량) */}
      <div className="relative z-[1] grid grid-cols-3 items-center px-3 py-2">
        <div className="flex justify-end">
          {isAsk && <QtyText side={row.side} qty={row.qty} />}
        </div>
        <div>
          <PriceCenter
            side={row.side}
            price={row.price}
            basePrice={basePrice}
          />
        </div>
        <div className="flex justify-start">
          {!isAsk && <QtyText side={row.side} qty={row.qty} />}
        </div>
      </div>
    </div>
  );
};

const TotalsBar: React.FC<{ buy: number; sell: number }> = ({ buy, sell }) => {
  const total = Math.max(1, buy + sell);
  const buyPct = (buy / total) * 100;
  const sellPct = (sell / total) * 100;
  return (
    <div className="px-4 pt-2 pb-3">
      <div className="relative h-2 w-full overflow-hidden rounded-full bg-gray-100">
        <div
          className="h-full bg-[#E9F2FE]"
          style={{ width: `${buyPct}%` }}
          aria-label="매수 비중"
        />
        <div
          className="absolute top-0 right-0 h-full bg-[#FFE8EA]"
          style={{ width: `${sellPct}%` }}
          aria-label="매도 비중"
        />
      </div>
      <div className="mt-2 flex items-center justify-between text-[12px] font-medium">
        <span className={`${BID.text}`}>구매대기 {formatNumber(buy)}</span>
        <span className="text-gray-400">정규장</span>
        <span className={`${ASK.text}`}>판매대기 {formatNumber(sell)}</span>
      </div>
    </div>
  );
};

/** 중앙 한 줄 + 드래그 스크롤 + 사이드별 최대값으로 풀폭 스케일 */
const OrderBook: React.FC<OrderBookProps> = ({ data }) => {
  // 라인 병합 + 가격 내림차순
  const rows: Row[] = useMemo(() => {
    const ask = Object.entries<any>(data.Ask).map(([key, v]) => ({
      key: `ask-${key}`,
      side: 'ask' as const,
      ...v,
    }));
    const bid = Object.entries<any>(data.Buy).map(([key, v]) => ({
      key: `bid-${key}`,
      side: 'bid' as const,
      ...v,
    }));
    return [...ask, ...bid].sort((a, b) => b.price - a.price);
  }, [data]);

  // 사이드별 최대 물량(이 값을 기준으로 해당 사이드가 화면 반쪽을 100%로 사용)
  const { maxAsk, maxBid } = useMemo(() => {
    const asks = rows.filter(r => r.side === 'ask').map(r => r.qty);
    const bids = rows.filter(r => r.side === 'bid').map(r => r.qty);
    return {
      maxAsk: Math.max(1, ...(asks.length ? asks : [1])),
      maxBid: Math.max(1, ...(bids.length ? bids : [1])),
    };
  }, [rows]);

  const totalAsk = useMemo(
    () => rows.filter(r => r.side === 'ask').reduce((s, r) => s + r.qty, 0),
    [rows],
  );
  const totalBuy = useMemo(
    () => rows.filter(r => r.side === 'bid').reduce((s, r) => s + r.qty, 0),
    [rows],
  );
  const basePrice = getBasePrice(data);

  // 드래그 스크롤
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const [dragging, setDragging] = useState(false);
  const startY = useRef(0);
  const startTop = useRef(0);

  // 처음 로딩될 때 스크롤을 가운데로 위치
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;

    // 스크롤을 가운데로 위치 (전체 높이의 절반)
    const scrollHeight = el.scrollHeight;
    const clientHeight = el.clientHeight;
    const centerScrollTop = (scrollHeight - clientHeight) / 2;

    el.scrollTop = centerScrollTop;
  }, []); // rows가 변경될 때마다 실행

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

  return (
    <div className="flex h-full flex-col overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-gray-100">
      <SectionHeader
        title="호가"
        extra={
          <div className="text-xs text-gray-500">
            총 물량 {formatNumber(totalAsk + totalBuy)}
          </div>
        }
      />

      {/* 호가창 스크롤 영역 - 높이 제한 */}
      <div className="flex-1 overflow-hidden border-t border-gray-100">
        <div
          ref={scrollRef}
          className="mx-auto h-full max-w-[520px] cursor-grab overflow-y-auto px-2 py-2 select-none"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onPointerLeave={() => dragging && endDrag()}
        >
          <div className="h-1" />
          {rows.map(row => (
            <OneLineRow
              key={row.key}
              row={row}
              basePrice={basePrice}
              maxAsk={maxAsk}
              maxBid={maxBid}
            />
          ))}
          <div className="h-1" />
        </div>
      </div>

      <div className="border-t border-gray-100" />
      <TotalsBar buy={totalBuy} sell={totalAsk} />
    </div>
  );
};

export default OrderBook;
