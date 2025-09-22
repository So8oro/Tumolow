import { useEffect, useState, useRef } from 'react';
import { REALTIME_TABS } from '../model/constant';

type RealtimeChartTabsProps = {
	selectedTab: string;
	onChange: (tab: string) => void;
};

// 부모에서 받아서, 선택된 탭 및 변화 시 탭 변경 함수를 받아서 사용
function RealtimeChartTabs({ selectedTab, onChange }: RealtimeChartTabsProps) {
	// 탭 슬라이드 길이 조절(탭 버튼 DOM들을 차례대로 담아두는 배열을 만들기 위해서)
	const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
	
	// 탭 슬라이드 위치 조절
	const [indicatorStyle, setIndicatorStyle] = useState({left: 0, width: 0});

	// 인디케이터 위치 계산
  useEffect(() => {
    const index = REALTIME_TABS.indexOf(
      selectedTab as (typeof REALTIME_TABS)[number]
    );
    const currentTab = tabRefs.current[index];
    if (currentTab) {
      setIndicatorStyle({
        left: currentTab.offsetLeft,
        width: currentTab.offsetWidth,
      });
    }
  }, [selectedTab]);

	return (
		<div>
			<nav className="relative flex border-b border-gray-100" aria-label="실시간차트탭">
				{/* tabs를 읽어서 버튼으로 만들어서 렌더링 */}
				{REALTIME_TABS.map((tab, index) => (
					<button
						key={tab}
						role="tab"
						ref={(el) => {
							if (el) {
								tabRefs.current[index] = el;
							}
						}}
						onClick={() => onChange(tab)}
						className={`px-5 py-2.5 text-sm font-medium rounded-lg transition-colors ${
							selectedTab === tab
								? "text-gray-900"
								: "text-gray-500"
						}`}
						aria-label={tab}
						aria-selected={selectedTab === tab}
					>
						{tab}
					</button>
				))}
				{/* 인디케이터 */}
				<span className="absolute bottom-0 h-0.5 bg-gray-900 transition-all duration-200"
					style={{
						width: `${indicatorStyle.width}px`,
						left: `${indicatorStyle.left}px`,
					}}>
				</span>
			</nav>
		</div>
	);
}

export default RealtimeChartTabs;