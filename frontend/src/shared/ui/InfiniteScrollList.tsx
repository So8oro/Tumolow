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
  itemsPerPage = 10,
  className = "",
  loadingText = "로딩 중...",
  loadMoreText = "더 보기"
}: InfiniteScrollListProps<T>) {
  const [visibleItems, setVisibleItems] = useState<T[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const observerRef = useRef<IntersectionObserver | null>(null);
  const loadMoreRef = useRef<HTMLDivElement | null>(null);

  // items 배열의 내용이 실제로 변경되었는지 확인
  const itemsKey = useMemo(() => {
    return items.map((item, index) => `${index}-${JSON.stringify(item)}`).join('|');
  }, [items]);

  const loadMoreItems = useCallback(() => {
    if (isLoading) return;
    
    setIsLoading(true);
    
    // 실제 API 호출을 시뮬레이션
    setTimeout(() => {
      const startIndex = (currentPage - 1) * itemsPerPage;
      const endIndex = startIndex + itemsPerPage;
      const newItems = items.slice(startIndex, endIndex);
      
      setVisibleItems(prev => [...prev, ...newItems]);
      setCurrentPage(prev => prev + 1);
      setIsLoading(false);
    }, 500);
  }, [currentPage, itemsPerPage, items, isLoading]);

  useEffect(() => {
    // 초기 데이터 로드 - items가 변경될 때마다 상태 완전 초기화
    setVisibleItems([]);
    setCurrentPage(1);
    setIsLoading(false);
    
    const initialItems = items.slice(0, itemsPerPage);
    setVisibleItems(initialItems);
    setCurrentPage(2);
  }, [itemsKey, itemsPerPage]);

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

  const hasMoreItems = visibleItems.length < items.length;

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
