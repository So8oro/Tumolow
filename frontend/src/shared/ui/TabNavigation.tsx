interface TabItem {
  name: string;
  active?: boolean;
}

interface TabNavigationProps {
  tabs: TabItem[];
  activeTab: string;
  onTabChange: (tab: string) => void;
  className?: string;
}

function TabNavigation({ tabs, activeTab, onTabChange, className = "" }: TabNavigationProps) {
  return (
    <div className={`${className}`} aria-label="탭 네비게이션">
      <nav className="space-y-2" aria-label="메뉴 네비게이션">
        {tabs.map((tab) => (
          <button
            key={tab.name}
            onClick={() => onTabChange(tab.name)}
            aria-label={`${tab.name} 탭`}
            className={`w-full text-left px-4 py-3 rounded-lg transition-colors text-base ${
              activeTab === tab.name
                ? "bg-blue-50 text-blue-600 font-medium"
                : "text-gray-700 hover:bg-gray-50"
            }`}
          >
            {tab.name}
          </button>
        ))}
      </nav>
    </div>
  );
}

export default TabNavigation;
