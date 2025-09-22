import React from 'react';

interface StockDetailContentProps {
  children: React.ReactNode;
  className?: string;
}

/**
 * 주식 상세 페이지의 메인 컨텐츠 영역
 * 차트와 호가창을 포함하는 플렉스 컨테이너
 */
const StockDetailContent: React.FC<StockDetailContentProps> = ({
  children,
  className = '',
}) => {
  return (
    <div
      className={`flex flex-1 gap-6 overflow-hidden px-6 pt-0 pb-6 ${className}`}
    >
      {children}
    </div>
  );
};

export default StockDetailContent;
