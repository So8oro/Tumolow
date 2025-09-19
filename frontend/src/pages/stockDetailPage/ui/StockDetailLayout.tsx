import React from 'react';

interface StockDetailLayoutProps {
  children: React.ReactNode;
  className?: string;
}

/**
 * 주식 상세 페이지 전용 레이아웃 컴포넌트
 * 헤더 높이(64px)를 고려한 높이 설정
 */
const StockDetailLayout: React.FC<StockDetailLayoutProps> = ({
  children,
  className = '',
}) => {
  return (
    <main
      aria-label="주식 상세 페이지"
      className={`flex h-screen flex-col bg-gray-50 pr-[512px] ${className}`}
      style={{ height: 'calc(100vh - 64px)' }}
    >
      {children}
    </main>
  );
};

export default StockDetailLayout;
