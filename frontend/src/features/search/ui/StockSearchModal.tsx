import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStockSearch } from '../model/useStockSearch';
import { createKeyboardNavigationHandler, createEscapeHandler } from '../lib/keyboardUtils';
import { SEARCH_CONFIG, SEARCH_PLACEHOLDERS } from '../model/constants';
import type { SearchModalProps, StockSearchResult } from '../model/types';
import SearchInput from './SearchInput';
import StockItem from './StockItem';
import EmptyState from './EmptyState';
import RecommendedSection from './RecommendedSection';
import KeyboardShortcuts from './KeyboardShortcuts';

function StockSearchModal({ isOpen, onClose }: SearchModalProps) {
  const { searchQuery, setSearchQuery, searchResults, recommendedStocks, clearSearch } = useStockSearch(isOpen);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  // 모달이 열릴 때 입력 필드에 포커스
  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen]);

  // ESC 키로 모달 닫기
  useEffect(() => {
    const handleKeyDown = createEscapeHandler(() => {
      onClose();
      clearSearch();
    });

    if (isOpen) {
      document.addEventListener('keydown', handleKeyDown);
      return () => document.removeEventListener('keydown', handleKeyDown);
    }
  }, [isOpen, onClose, clearSearch]);

  const handleInputChange = (value: string) => {
    setSearchQuery(value);
    setSelectedIndex(-1);
  };

  const handleStockSelect = (stock: StockSearchResult) => {
    navigate(`/stockDetail/${stock.stockCode}`);
    onClose();
    clearSearch();
  };

  const handleKeyDown = createKeyboardNavigationHandler(
    searchQuery.trim() ? searchResults : recommendedStocks,
    selectedIndex,
    setSelectedIndex,
    handleStockSelect
  );

  const handleClear = () => {
    clearSearch();
    inputRef.current?.focus();
  };

  if (!isOpen) return null;

  return (
    <div className={`fixed inset-0 z-50 flex items-start justify-center pt-20 animate-in fade-in duration-${SEARCH_CONFIG.FADE_ANIMATION_DURATION}`}>
      {/* 배경 오버레이 */}
      <div 
        className="fixed inset-0 bg-black/30"
        onClick={() => {
          onClose();
          clearSearch();
        }}
      />
      
      {/* 모달 컨텐츠 */}
      <div className={`relative bg-white rounded-xl shadow-2xl w-full max-w-2xl mx-4 max-h-[80vh] overflow-hidden animate-in slide-in-from-top-4 duration-${SEARCH_CONFIG.MODAL_ANIMATION_DURATION} border border-gray-100`}>
        {/* 검색 입력 */}
        <div className="p-6 border-b border-gray-100">
          <SearchInput
            ref={inputRef}
            value={searchQuery}
            onChange={handleInputChange}
            onKeyDown={handleKeyDown}
            placeholder={SEARCH_PLACEHOLDERS.MODAL}
          />
        </div>

        {/* 검색 결과 또는 추천 검색어 */}
        <div className="max-h-96 overflow-y-auto">
          {searchQuery.trim() ? (
            // 검색 결과
            <div className="p-6">
              {searchResults.length > 0 ? (
                <div className="space-y-2">
                  {searchResults.map((stock, index) => (
                    <StockItem
                      key={stock.stockCode}
                      stock={stock}
                      isSelected={index === selectedIndex}
                      onClick={handleStockSelect}
                    />
                  ))}
                </div>
              ) : (
                <EmptyState />
              )}
            </div>
          ) : (
            // 추천 검색어
            <RecommendedSection
              stocks={recommendedStocks}
              selectedIndex={selectedIndex}
              onStockSelect={handleStockSelect}
            />
          )}
        </div>

        {/* 하단 안내 */}
        <KeyboardShortcuts />
      </div>
    </div>
  );
}

export default StockSearchModal;