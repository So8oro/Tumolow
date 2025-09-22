/**
 * 무한 스크롤 트리거 컴포넌트
 */

import { useRef, useEffect, useCallback, ReactNode, forwardRef } from 'react';

export interface InfiniteScrollTriggerProps {
  onLoadMore: () => void;
  hasNextPage: boolean;
  isLoading: boolean;
  threshold?: number;
  children?: ReactNode;
  className?: string;
  loadingText?: string;
  endText?: string;
}

const InfiniteScrollTrigger = forwardRef<HTMLDivElement, InfiniteScrollTriggerProps>(({
  onLoadMore,
  hasNextPage,
  isLoading,
  threshold = 0.1,
  children,
  className = '',
  loadingText = '더 많은 데이터를 불러오는 중...',
  endText = '모든 데이터를 불러왔습니다'
}, ref) => {
  const triggerRef = useRef<HTMLDivElement>(null);

  const handleScroll = useCallback(() => {
    // Use the provided ref or internal triggerRef
    const currentRef = (ref as React.RefObject<HTMLDivElement>)?.current || triggerRef.current;
    if (!currentRef || !hasNextPage || isLoading) return;

    const rect = currentRef.getBoundingClientRect();
    const windowHeight = window.innerHeight;

    // Check if the trigger element is within the viewport + threshold
    if (rect.top <= windowHeight * (1 + threshold)) {
      onLoadMore();
    }
  }, [onLoadMore, hasNextPage, isLoading, threshold, ref]);

  useEffect(() => {
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [handleScroll]);

  return (
    <div ref={ref || triggerRef} className={`py-4 ${className}`}>
      {children}

      {isLoading && (
        <div className="text-center">
          <div className="inline-flex items-center gap-2 text-gray-500">
            <div className="w-4 h-4 border-2 border-gray-300 border-t-blue-500 rounded-full animate-spin"></div>
            <span>{loadingText}</span>
          </div>
        </div>
      )}

      {!hasNextPage && !isLoading && (
        <div className="text-center py-4">
          <p className="text-gray-400 text-sm">{endText}</p>
        </div>
      )}
    </div>
  );
});

InfiniteScrollTrigger.displayName = 'InfiniteScrollTrigger';

export default InfiniteScrollTrigger;
