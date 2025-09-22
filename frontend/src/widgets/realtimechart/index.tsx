import { useState, useEffect } from 'react';
import { RealtimeChartHeader } from './ui/RealtimeChartHeader';
import RealtimeChartContentWithSuspense from './ui/RealtimeChartContent';

function RealtimeChart() {
  const [selectedTab, setSelectedTab] = useState('거래대금');
  const [currentTime, setCurrentTime] = useState(new Date());

  // 실시간 시계 업데이트
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  return (
      <div className="w-full lg:w-3/4 h-[calc(100vh-112px)] bg-white rounded-2xl shadow-sm border border-gray-200 flex flex-col min-w-0" data-testid="realtimechart">
      {/* 헤더 */}
      <RealtimeChartHeader 
        selectedTab={selectedTab} 
        onTabChange={setSelectedTab} 
      />

      {/* 콘텐츠: 위젯 크기에 맞게 */}
      <div className="flex-1 w-full px-4 pb-4 overflow-hidden">
        <RealtimeChartContentWithSuspense selectedTab={selectedTab} />
      </div>
    </div>
  );
}

export default RealtimeChart;