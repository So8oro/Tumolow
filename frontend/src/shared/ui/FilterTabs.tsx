/**
 * 필터 탭 컴포넌트
 */

import { ReactNode } from 'react';

export interface FilterTab {
  readonly key: string;
  readonly label: string;
  readonly count?: number;
}

export interface FilterTabsProps {
  tabs: readonly FilterTab[];
  activeTab: string;
  onTabChange: (tabKey: string) => void;
  className?: string;
  variant?: 'default' | 'rounded' | 'pills';
  size?: 'sm' | 'md' | 'lg';
}

export default function FilterTabs({
  tabs,
  activeTab,
  onTabChange,
  className = '',
  variant = 'default',
  size = 'md'
}: FilterTabsProps) {
  const baseClasses = "flex-grow text-center font-medium transition-all duration-200";
  const activeClasses = "bg-white text-gray-900 shadow-sm border border-gray-200";
  const inactiveClasses = "text-gray-600 hover:text-gray-900 hover:bg-gray-100";

  const sizeClasses = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-4 py-2 text-sm',
    lg: 'px-5 py-2.5 text-base',
  };

  const variantClasses = {
    default: 'rounded-md',
    rounded: 'rounded-xl',
    pills: 'rounded-full',
  };

  return (
    <div className={`flex space-x-1 bg-gray-50 p-1 ${variantClasses[variant]} ${className}`}>
      {tabs.map((tab) => (
        <button
          key={tab.key}
          onClick={() => onTabChange(tab.key)}
          className={`${baseClasses} ${sizeClasses[size]} ${variantClasses[variant]} ${
            activeTab === tab.key ? activeClasses : inactiveClasses
          }`}
        >
          {tab.label}
          {tab.count !== undefined && (
            <span className="ml-2 text-xs font-semibold opacity-70">({tab.count})</span>
          )}
        </button>
      ))}
    </div>
  );
}
