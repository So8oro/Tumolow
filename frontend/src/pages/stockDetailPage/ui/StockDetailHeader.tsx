import React from 'react';

interface StockDetailHeaderProps {
  children: React.ReactNode;
  className?: string;
}

/**
 * 주식 상세 페이지의 헤더 영역
 * 메타데이터를 포함하는 상단 영역
 */
const StockDetailHeader: React.FC<StockDetailHeaderProps> = ({ 
  children, 
  className = '' 
}) => {
  return (
    <div className={`flex-shrink-0 p-4 ${className}`}>
      {children}
    </div>
  );
};

export default StockDetailHeader;
