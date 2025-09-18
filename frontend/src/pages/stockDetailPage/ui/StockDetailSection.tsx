import React from 'react';

interface StockDetailSectionProps {
  children: React.ReactNode;
  width?: 'half' | 'quarter' | 'full';
  className?: string;
  padding?: boolean;
  testId?: string;
}

/**
 * 주식 상세 페이지의 개별 섹션 컴포넌트
 * 차트, 호가창, 메타데이터 등을 감싸는 컨테이너
 */
const StockDetailSection: React.FC<StockDetailSectionProps> = ({
  children,
  width = 'half',
  className = '',
  padding = true,
  testId,
}) => {
  const widthClass = {
    half: 'w-1/2',
    quarter: 'w-1/4',
    full: 'w-full',
  }[width];

  const paddingClass = padding ? 'p-4 pt-0' : '';

  return (
    <div
      className={`${widthClass} ${paddingClass} ${className}`}
      data-testid={testId}
    >
      {children}
    </div>
  );
};

export default StockDetailSection;
