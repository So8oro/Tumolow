import { useState, useEffect } from 'react';
import { createSearchTriggerHandler } from '../lib/keyboardUtils';

export const useSearchTrigger = () => {
  const [isSearchModalOpen, setIsSearchModalOpen] = useState(false);

  // '/' 키 단축키로 검색 모달 열기
  useEffect(() => {
    const handleKeyDown = createSearchTriggerHandler(() => setIsSearchModalOpen(true));

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);

  const openSearchModal = () => setIsSearchModalOpen(true);
  const closeSearchModal = () => setIsSearchModalOpen(false);

  return {
    isSearchModalOpen,
    openSearchModal,
    closeSearchModal,
  };
};
