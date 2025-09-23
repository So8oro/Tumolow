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
      <div className="w-full lg:w-3/4 h-[calc(100vh-112px)] bg-white rounded-2xl shadow-sm border border-gray-200 flex flex-col min-w-0 relative" data-testid="realtimechart">
      {/* 헤더 */}
      <RealtimeChartHeader 
        selectedTab={selectedTab} 
        onTabChange={setSelectedTab} 
      />

      {/* 콘텐츠: 위젯 크기에 맞게 */}
      <div className="flex-1 w-full px-4 pb-4 overflow-hidden relative">
        <RealtimeChartContentWithSuspense selectedTab={selectedTab} />
        
        {/* API 유량 제한 안내 오버레이 */}
        <div className="absolute inset-0 bg-white/90 backdrop-blur-sm flex items-center justify-center z-10">
          <div className="text-center p-6 bg-white rounded-lg shadow-lg border border-gray-200 max-w-sm">
            <div className="mb-4">
              <div className="w-12 h-12 mx-auto mb-3 bg-orange-100 rounded-full flex items-center justify-center">
                <svg className="w-6 h-6 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                실시간 차트 서비스 안내
              </h3>
              <p className="text-sm text-gray-600 leading-relaxed">
                API 유량 제한으로 인해<br />
                실시간 차트 제공이 어려운 점<br />
                <span className="font-medium text-gray-800">양해부탁드립니다</span>
              </p>
            </div>
            <div className="text-xs text-gray-500">
              현재 정적 차트 데이터로 표시됩니다
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default RealtimeChart;