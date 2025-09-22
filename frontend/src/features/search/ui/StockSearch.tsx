import { useState, useRef, useEffect } from 'react';
import { useStockSearch, type StockSearchResult } from '../model/useStockSearch';
import { useNavigate } from 'react-router-dom';

interface StockSearchProps {
  className?: string;
  placeholder?: string;
  showTitle?: boolean;
}

function StockSearch({ 
  className = "",
  placeholder = "종목명 또는 종목코드로 검색하세요",
  showTitle = true
}: StockSearchProps) {
  const { searchQuery, setSearchQuery, searchResults, clearSearch } = useStockSearch();
  const [isOpen, setIsOpen] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  // 검색 결과가 있을 때 드롭다운 열기
  useEffect(() => {
    setIsOpen(searchResults.length > 0 && searchQuery.trim() !== '');
  }, [searchResults, searchQuery]);

  // 외부 클릭 시 드롭다운 닫기
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node) &&
        inputRef.current &&
        !inputRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
        setSelectedIndex(-1);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
    setSelectedIndex(-1);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!isOpen) return;

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setSelectedIndex(prev => 
          prev < searchResults.length - 1 ? prev + 1 : 0
        );
        break;
      case 'ArrowUp':
        e.preventDefault();
        setSelectedIndex(prev => 
          prev > 0 ? prev - 1 : searchResults.length - 1
        );
        break;
      case 'Enter':
        e.preventDefault();
        if (selectedIndex >= 0 && selectedIndex < searchResults.length) {
          handleStockSelect(searchResults[selectedIndex]);
        }
        break;
      case 'Escape':
        setIsOpen(false);
        setSelectedIndex(-1);
        break;
    }
  };

  const handleStockSelect = (stock: StockSearchResult) => {
    setSearchQuery(`${stock.companyName} (${stock.stockCode})`);
    setIsOpen(false);
    setSelectedIndex(-1);
    navigate(`/stockDetail/${stock.stockCode}`);
  };

  const handleClear = () => {
    clearSearch();
    inputRef.current?.focus();
  };

  return (
    <div className={`w-full max-w-md ${className}`}>
      {showTitle && (
        <h2 className="text-lg font-semibold text-gray-900 mb-4">종목 검색</h2>
      )}
      
      <div className="relative">
        <div className="relative">
          <input
            ref={inputRef}
            type="text"
            value={searchQuery}
            onChange={handleInputChange}
            onKeyDown={handleKeyDown}
            onFocus={() => {
              if (searchResults.length > 0) {
                setIsOpen(true);
              }
            }}
            placeholder={placeholder}
            className="w-full px-4 py-3 pr-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none text-sm"
          />
          {searchQuery && (
            <button
              onClick={handleClear}
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
              type="button"
            >
              ✕
            </button>
          )}
        </div>

        {isOpen && searchResults.length > 0 && (
          <div
            ref={dropdownRef}
            className="absolute z-50 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-60 overflow-y-auto"
          >
            {searchResults.map((stock, index) => (
              <div
                key={stock.stockCode}
                onClick={() => handleStockSelect(stock)}
                className={`px-4 py-3 cursor-pointer hover:bg-gray-100 transition-colors ${
                  index === selectedIndex ? 'bg-blue-50' : ''
                }`}
              >
                <div className="font-medium text-gray-900">{stock.companyName}</div>
                <div className="text-sm text-gray-500">{stock.stockCode}</div>
              </div>
            ))}
          </div>
        )}
      </div>

      {searchQuery && searchResults.length === 0 && (
        <div className="mt-2 text-sm text-gray-500">
          검색 결과가 없습니다.
        </div>
      )}
    </div>
  );
}

export default StockSearch;
