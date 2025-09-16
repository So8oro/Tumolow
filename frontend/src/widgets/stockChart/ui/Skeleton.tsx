import React, { useMemo } from 'react';
import { buildMockCandles } from '../model/mockCandleGenerator';

type Props = {
  width?: string | number;
  height?: number;
  candleCount?: number;
};

function formatK(n: number) {
  if (n >= 1000) return `${Math.round(n / 1000)}k`;
  return `${n}`;
}

export default function StockChartSkeleton({
  width = '100%',
  height = 420,
  candleCount = 48,
}: Props) {
  const mockData = useMemo(() => {
    return buildMockCandles({
      stockCode: 'A005930',
      interval: '1min',
      count: candleCount,
      basePrice: 75000,
    });
  }, [candleCount]);

  const candles = mockData.Out;

  const svgPadding = { left: 40, right: 80, top: 20, bottom: 90 };
  const chartWidth = 1000;
  const chartHeight = 600;
  const candleAreaHeight = 380;
  const volumeAreaHeight = 120;
  const maxPrice = Math.max(...candles.map(c => c.high));
  const minPrice = Math.min(...candles.map(c => c.low));
  const priceRange = maxPrice - minPrice || 1;
  const maxVol = Math.max(...candles.map(c => c.volume));

  const priceToY = (p: number) =>
    svgPadding.top + ((maxPrice - p) / priceRange) * candleAreaHeight;
  const volToH = (v: number) => (v / maxVol) * volumeAreaHeight;

  const usableWidth = chartWidth - svgPadding.left - svgPadding.right;
  const candleStep = usableWidth / Math.max(1, candleCount - 1);

  const ticks = 4;
  const yTicks = new Array(ticks + 1).fill(0).map((_, i) => {
    const p = Math.round(minPrice + (priceRange * i) / ticks);
    return p;
  });

  return (
    <div
      className="bg-background w-1/2 overflow-hidden rounded-lg"
      aria-label="주식 차트 스켈레톤"
      role="status"
    >
      <div className="flex items-center gap-2">
        <div className="text-muted-foreground flex items-center gap-1 px-2 py-1 text-sm">
          <div className="bg-muted mr-1 inline h-4 w-4 animate-pulse rounded" />
          <div className="bg-muted h-4 w-20 animate-pulse rounded" />
        </div>
        <div className="text-muted-foreground flex items-center gap-1 px-2 py-1 text-sm">
          <div className="bg-muted mr-1 inline h-4 w-4 animate-pulse rounded" />
          <div className="bg-muted h-4 w-16 animate-pulse rounded" />
        </div>
      </div>

      <div className="mb-4 flex items-center justify-between">
        <div className="flex gap-2">
          {['1분', '일', '주', '월', '년'].map(tf => (
            <div key={tf} className="relative">
              <div className="bg-muted h-8 w-12 animate-pulse rounded px-3 py-1 text-sm" />
              {tf === '1분' && (
                <div className="absolute top-full left-0 z-10 mt-1 rounded border border-gray-200 bg-white shadow-lg">
                  {['1분', '5분', '15분', '30분', '60분'].map(option => (
                    <div
                      key={option}
                      className="bg-muted block h-8 w-16 w-full animate-pulse px-3 py-1 text-left text-sm"
                    />
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="relative overflow-hidden rounded border border-gray-200 bg-white/5">
        <div className="absolute top-10 right-6 z-20 flex flex-col items-end gap-4">
          {yTicks
            .slice()
            .reverse()
            .map((p, idx) => (
              <div
                key={idx}
                className="bg-muted text-muted-foreground animate-pulse rounded px-3 py-1 text-sm"
                style={{ minWidth: 56, textAlign: 'right' }}
              >
                {formatK(p)}
              </div>
            ))}
        </div>

        <svg
          viewBox={`0 0 ${chartWidth} ${chartHeight}`}
          preserveAspectRatio="xMidYMid meet"
          style={{ width: '100%', height }}
          className="bg-transparent"
          aria-hidden
        >
          {new Array(5).fill(0).map((_, i) => {
            const y = svgPadding.top + (i / 4) * candleAreaHeight;
            return (
              <line
                key={i}
                x1={svgPadding.left}
                x2={chartWidth - svgPadding.right}
                y1={y}
                y2={y}
                stroke="#f3f4f6"
                strokeWidth={1}
              />
            );
          })}

          <line
            x1={chartWidth - svgPadding.right - 60}
            x2={chartWidth - svgPadding.right - 60}
            y1={svgPadding.top}
            y2={svgPadding.top + candleAreaHeight + volumeAreaHeight}
            stroke="#e5e7eb"
            strokeWidth={1}
            opacity={0.6}
          />

          {candles.map((candle, i) => {
            const cx = svgPadding.left + i * candleStep;
            const wickY1 = priceToY(candle.high);
            const wickY2 = priceToY(candle.low);
            const bodyTop = priceToY(Math.max(candle.open, candle.close));
            const bodyBottom = priceToY(Math.min(candle.open, candle.close));
            const bodyHeight = Math.max(2, bodyBottom - bodyTop);
            const bodyWidth = Math.max(4, candleStep * 0.6);

            const wickExtension = 32;
            const wickTop = bodyTop - wickExtension;
            const wickBottom = bodyBottom + wickExtension;

            return (
              <g key={i} transform={`translate(${cx},0)`}>
                <line
                  x1={0}
                  x2={0}
                  y1={wickTop}
                  y2={wickBottom}
                  stroke="#9ca3af"
                  strokeWidth={1}
                  strokeLinecap="round"
                >
                  <animate
                    attributeName="opacity"
                    values="0.3;0.8;0.3"
                    dur="2s"
                    repeatCount="indefinite"
                    begin={`${i * 0.05}s`}
                  />
                </line>
                <rect
                  x={-bodyWidth / 2}
                  y={bodyTop}
                  width={bodyWidth}
                  height={Math.max(bodyHeight + 12, 8)}
                  rx={2}
                  ry={2}
                  fill="#9ca3af"
                  opacity={0.7}
                >
                  <animate
                    attributeName="opacity"
                    values="0.4;0.9;0.4"
                    dur="2s"
                    repeatCount="indefinite"
                    begin={`${i * 0.05}s`}
                  />
                </rect>
              </g>
            );
          })}

          {candles.map((candle, i) => {
            const cx = svgPadding.left + i * candleStep;
            const volH = volToH(candle.volume);
            const x = cx - candleStep * 0.5 * 0.6;
            const y =
              svgPadding.top + candleAreaHeight + (volumeAreaHeight - volH);
            const w = Math.max(3, candleStep * 0.6);
            return (
              <rect
                key={`v${i}`}
                x={x}
                y={y}
                width={w}
                height={volH}
                fill="#9ca3af"
                fillOpacity={0.6}
                rx={2}
              >
                <animate
                  attributeName="opacity"
                  values="0.3;0.7;0.3"
                  dur="2.5s"
                  repeatCount="indefinite"
                  begin={`${i * 0.08}s`}
                />
              </rect>
            );
          })}

          {new Array(6).fill(0).map((_, k) => {
            const x = svgPadding.left + (k / 5) * usableWidth;
            const y = svgPadding.top + candleAreaHeight + volumeAreaHeight + 18;
            return (
              <rect
                key={`xtick-${k}`}
                x={x - 18}
                y={y}
                width={36}
                height={12}
                rx={6}
                fill="#e6e7eb"
                fillOpacity={0.12}
              />
            );
          })}
        </svg>
      </div>
    </div>
  );
}
