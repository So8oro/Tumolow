import React from 'react';

interface TradeExecutionTabsProps {
  activeTab: 'realtime' | 'daily';
  onTabChange: (tab: 'realtime' | 'daily') => void;
}

const TradeExecutionTabs: React.FC<TradeExecutionTabsProps> = ({
  activeTab,
  onTabChange,
}) => {
  return (
    <div className="border-b border-gray-100">
      <div className="flex">
        <button
          onClick={() => onTabChange('realtime')}
          className={`flex-1 px-3 py-2 text-sm font-medium transition-colors ${
            activeTab === 'realtime'
              ? 'border-b-2 border-blue-600 bg-blue-50 text-blue-600'
              : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
          }`}
        >
          실시간
        </button>
        <button
          onClick={() => onTabChange('daily')}
          className={`flex-1 px-3 py-2 text-sm font-medium transition-colors ${
            activeTab === 'daily'
              ? 'border-b-2 border-blue-600 bg-blue-50 text-blue-600'
              : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
          }`}
        >
          일별
        </button>
      </div>
    </div>
  );
};

export default TradeExecutionTabs;
