import { getMarketStatus, getMarketStatusStyles, formatCurrentTime } from '@/shared/lib/marketUtils';
import RealtimeChartTabs from './RealtimeChartTabs';

interface RealtimeChartHeaderProps {
  selectedTab: string;
  onTabChange: (tab: string) => void;
}

export function RealtimeChartHeader({ selectedTab, onTabChange }: RealtimeChartHeaderProps) {
  const currentTime = new Date();
  const marketStatus = getMarketStatus();
  const statusStyles = getMarketStatusStyles(marketStatus);

  return (
    <div className="px-4 pt-4 pb-2">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center space-x-2">
          <div>
            <h2 className="text-base font-bold text-gray-900 mb-0.5">실시간 차트</h2>
            <div className="flex items-center space-x-2">
              <span className="text-gray-600 text-xs font-medium">
                오늘 {formatCurrentTime()} 기준
              </span>
              <div className={statusStyles.container}>
                <div className={statusStyles.dot}></div>
                {marketStatus}
              </div>
            </div>
          </div>
        </div>
      </div>
      {/* Tabs */}
      <div>
        <RealtimeChartTabs selectedTab={selectedTab} onChange={onTabChange} />
      </div>
    </div>
  );
}

