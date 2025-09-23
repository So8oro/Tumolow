/**
 * 월 선택 컴포넌트
 */

import { ReactNode } from 'react';

export interface MonthOption {
  readonly value: string;
  readonly label: string;
}

export interface MonthSelectorProps {
  value: string;
  onChange: (value: string) => void;
  options: readonly MonthOption[];
  className?: string;
  placeholder?: string;
  disabled?: boolean;
}

export default function MonthSelector({
  value,
  onChange,
  options,
  className = '',
  placeholder = '월 선택',
  disabled = false,
}: MonthSelectorProps) {
  return (
    <div className={`relative ${className}`}>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="appearance-none px-4 py-2 pr-8 border border-gray-200 rounded-xl text-sm bg-white hover:border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
        disabled={disabled}
      >
        {placeholder && <option value="" disabled>{placeholder}</option>}
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <div className="absolute inset-y-0 right-0 flex items-center pr-2 pointer-events-none">
        <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </div>
    </div>
  );
}
