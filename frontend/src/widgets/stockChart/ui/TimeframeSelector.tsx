import React from 'react';

export interface TimeframeOption {
  key: string;
  label: string;
}

interface TimeframeSelectorProps {
  options: TimeframeOption[];
  selectedInterval: string;
  onIntervalChange: (interval: string) => void;
  className?: string;
}

/**
 * 차트 타임프레임 선택기 컴포넌트
 */
export const TimeframeSelector: React.FC<TimeframeSelectorProps> = ({
  options,
  selectedInterval,
  onIntervalChange,
  className = '',
}) => {
  const handleIntervalClick = (key: string) => {
    console.log('버튼 클릭:', { key, selectedInterval });
    onIntervalChange(key);
  };

  return (
    <div
      className={`flex items-center gap-2 border-b border-gray-100 px-4 py-2 ${className}`}
    >
      {options.map(({ key, label }) => (
        <button
          key={key}
          type="button"
          onClick={() => handleIntervalClick(key)}
          className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
            selectedInterval === key
              ? 'bg-blue-500 text-white'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          {label}
        </button>
      ))}
    </div>
  );
};
