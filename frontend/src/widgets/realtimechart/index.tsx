import { useState } from 'react';
import { RealtimeChartHeader } from './ui/RealtimeChartHeader';
import RealtimeChartContentWithSuspense from './ui/RealtimeChartContent';
import { ChartOverlay } from '../stockChart/ui/ChartOverlay';
import { useRealtimeClock } from './lib/useRealtimeClock';
import { useOverlay } from '../stockChart/lib/useOverlay';

interface RealtimeChartProps {
  className?: string;
}

function RealtimeChart({ className = '' }: RealtimeChartProps) {
  const [selectedTab, setSelectedTab] = useState('거래대금');
  const { currentTime } = useRealtimeClock();
  const { isVisible: isOverlayVisible, hide: hideOverlay } = useOverlay();

  return (
    <div
      className={`relative flex h-[calc(100vh-112px)] w-full min-w-0 flex-col rounded-2xl border border-gray-200 bg-white shadow-sm lg:w-3/4 ${className}`}
      data-testid="realtimechart"
    >
      {/* 헤더 */}
      <RealtimeChartHeader
        selectedTab={selectedTab}
        onTabChange={setSelectedTab}
      />

      {/* 콘텐츠: 위젯 크기에 맞게 */}
      <div className="relative w-full flex-1 overflow-hidden px-4 pb-4">
        <RealtimeChartContentWithSuspense selectedTab={selectedTab} />

        <ChartOverlay isVisible={isOverlayVisible} onClose={hideOverlay} />
      </div>
    </div>
  );
}

export default RealtimeChart;
