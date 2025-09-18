import React from 'react';

export interface TimeframeOption {
  key: string;
  label: string;
}

export interface TimeframeSelectorProps {
  options: TimeframeOption[];
  selectedInterval: string;
  onIntervalChange: (interval: string) => void;
  className?: string;
}

/**
 * 타임프레임 선택 컴포넌트 (뷰만 담당)
 */
export const TimeframeSelector: React.FC<TimeframeSelectorProps> = ({
  options,
  selectedInterval,
  onIntervalChange,
  className = '',
}) => {
  return (
    <div
      className={`flex items-center gap-2 border-b border-gray-100 px-5 py-3 ${className}`}
    >
      {options.map(({ key, label }) => (
        <button
          key={key}
          type="button"
          onClick={() => onIntervalChange(key)}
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
