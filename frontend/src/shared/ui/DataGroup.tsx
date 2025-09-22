/**
 * 데이터 그룹 컴포넌트
 */

import React, { ReactNode } from 'react';

interface DataGroupProps {
  title: string;
  children: ReactNode;
  className?: string;
  headerClassName?: string;
  contentClassName?: string;
  showCount?: boolean;
  count?: number;
}

export default function DataGroup({
  title,
  children,
  className = '',
  headerClassName = '',
  contentClassName = '',
  showCount = false,
  count,
}: DataGroupProps) {
  return (
    <div className={`space-y-3 ${className}`}>
      <h3 className={`text-base font-medium text-gray-500 ${headerClassName}`}>
        {title}
        {showCount && count !== undefined && (
          <span className="ml-2 text-sm text-gray-400">({count})</span>
        )}
      </h3>
      <div className={`space-y-2 ${contentClassName}`}>
        {children}
      </div>
    </div>
  );
}
