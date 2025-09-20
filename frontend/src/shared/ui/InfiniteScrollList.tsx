import { useState, useEffect, useRef, useCallback, useMemo } from 'react';

interface InfiniteScrollListProps<T> {
  items: T[];
  renderItem: (item: T, index: number) => React.ReactNode;
  itemsPerPage?: number;
  className?: string;
  loadingText?: string;
  loadMoreText?: string;
}

function InfiniteScrollList<T>({ 
  items, 
  renderItem, 
  itemsPerPage = 5,
  className = "",
  loadingText = "로딩 중...",
  loadMoreText = "더 보기"
}: InfiniteScrollListProps<T>) {
  const [visibleCount, setVisibleCount] = useState(itemsPerPage);
  const [isLoading, setIsLoading] = useState(false);
  const observerRef = useRef<IntersectionObserver | null>(null);
  const loadMoreRef = useRef<HTMLDivElement | null>(null);

  // 중복 제거된 아이템들
  const uniqueItems = useMemo(() => {
    const seen = new Set();
    return items.filter((item) => {
      const key = JSON.stringify(item);
      if (seen.has(key)) {
        return false;
      }
      seen.add(key);
      return true;
    });
  }, [items]);

  // 현재 보여줄 아이템들
  const visibleItems = useMemo(() => {
    return uniqueItems.slice(0, visibleCount);
  }, [uniqueItems, visibleCount]);

  const loadMoreItems = useCallback(() => {
    if (isLoading || visibleCount >= uniqueItems.length) return;
    
    setIsLoading(true);
    
    // 간단한 지연 후 더 많은 아이템 표시
    setTimeout(() => {
      setVisibleCount(prev => Math.min(prev + itemsPerPage, uniqueItems.length));
      setIsLoading(false);
    }, 300);
  }, [isLoading, visibleCount, uniqueItems.length, itemsPerPage]);

  // items가 변경되면 visibleCount 초기화
  useEffect(() => {
    setVisibleCount(itemsPerPage);
    setIsLoading(false);
  }, [items, itemsPerPage]);

  useEffect(() => {
    // Intersection Observer 설정
    observerRef.current = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !isLoading) {
          loadMoreItems();
        }
      },
      { threshold: 0.1 }
    );

    if (loadMoreRef.current) {
      observerRef.current.observe(loadMoreRef.current);
    }

    return () => {
      if (observerRef.current) {
        observerRef.current.disconnect();
      }
    };
  }, [loadMoreItems, isLoading]);

  const hasMoreItems = visibleCount < uniqueItems.length;

  return (
    <div className={className}>
      {visibleItems.map((item, index) => renderItem(item, index))}
      
      {hasMoreItems && (
        <div ref={loadMoreRef} className="flex justify-center py-4">
          {isLoading ? (
            <div className="text-gray-500">{loadingText}</div>
          ) : (
            <div className="text-gray-400">{loadMoreText}</div>
          )}
        </div>
      )}
    </div>
  );
}

export default InfiniteScrollList;
