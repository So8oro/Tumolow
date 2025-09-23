import { useState, useCallback } from 'react';

interface UseOverlayOptions {
  initialVisible?: boolean;
}

interface UseOverlayReturn {
  isVisible: boolean;
  show: () => void;
  hide: () => void;
  toggle: () => void;
}

/**
 * 오버레이 표시/숨김을 관리하는 훅
 */
export const useOverlay = (
  options: UseOverlayOptions = {},
): UseOverlayReturn => {
  const { initialVisible = true } = options;
  const [isVisible, setIsVisible] = useState(initialVisible);

  const show = useCallback(() => {
    setIsVisible(true);
  }, []);

  const hide = useCallback(() => {
    setIsVisible(false);
  }, []);

  const toggle = useCallback(() => {
    setIsVisible(prev => !prev);
  }, []);

  return {
    isVisible,
    show,
    hide,
    toggle,
  };
};
