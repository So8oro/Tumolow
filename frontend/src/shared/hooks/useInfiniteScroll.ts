/**
 * 무한 스크롤을 위한 커스텀 훅들
 */

import { useRef, useEffect, useCallback, useState } from 'react';

export interface UseInfiniteScrollOptions {
  threshold?: number;
  rootMargin?: string;
  enabled?: boolean;
}

export interface UseInfiniteScrollReturn {
  loadMoreRef: React.RefObject<HTMLDivElement | null>;
  isIntersecting: boolean;
}

/**
 * 무한 스크롤을 위한 Intersection Observer 훅
 */
export const useInfiniteScroll = ({
  threshold = 0.1,
  rootMargin = '0px',
  enabled = true,
}: UseInfiniteScrollOptions = {}): UseInfiniteScrollReturn => {
  const loadMoreRef = useRef<HTMLDivElement | null>(null);
  const [isIntersecting, setIntersecting] = useState(false);

  const observerCallback = useCallback(([entry]: IntersectionObserverEntry[]) => {
    setIntersecting(entry.isIntersecting);
  }, []);

  useEffect(() => {
    if (!enabled) return;

    const observer = new IntersectionObserver(observerCallback, {
      rootMargin,
      threshold,
    });

    const currentRef = loadMoreRef.current;
    if (currentRef) {
      observer.observe(currentRef);
    }

    return () => {
      if (currentRef) {
        observer.unobserve(currentRef);
      }
      observer.disconnect();
    };
  }, [loadMoreRef, observerCallback, rootMargin, threshold, enabled]);

  return { loadMoreRef, isIntersecting };
};

export interface UseScrollInfiniteScrollReturn {
  loadMoreRef: React.RefObject<HTMLDivElement | null>;
}

/**
 * 스크롤 이벤트를 직접 감지하여 무한 스크롤을 구현하는 훅
 * Intersection Observer가 작동하지 않는 환경이나, 더 세밀한 제어가 필요할 때 사용
 */
export const useScrollInfiniteScroll = (
  onLoadMore: () => void,
  hasNextPage: boolean,
  isLoading: boolean,
  threshold: number = 0.1 // 뷰포트 하단에서 이 비율만큼 남았을 때 로드
): UseScrollInfiniteScrollReturn => {
  const loadMoreRef = useRef<HTMLDivElement | null>(null);

  const handleScroll = useCallback(() => {
    const currentRef = loadMoreRef.current;
    if (!currentRef || !hasNextPage || isLoading) return;

    const rect = currentRef.getBoundingClientRect();
    const windowHeight = window.innerHeight;

    // 요소가 뷰포트 하단에서 threshold 비율만큼 남았을 때
    if (rect.top <= windowHeight * (1 + threshold)) {
      onLoadMore();
    }
  }, [onLoadMore, hasNextPage, isLoading, threshold]);

  useEffect(() => {
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [handleScroll]);

  return { loadMoreRef };
};
