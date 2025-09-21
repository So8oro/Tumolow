// Components
export { default as StockSearchModal } from './ui/StockSearchModal';
// export { default as StockSearch } from './ui/StockSearch';
export { default as SearchInput } from './ui/SearchInput';
export { default as StockItem } from './ui/StockItem';
export { default as EmptyState } from './ui/EmptyState';
export { default as RecommendedSection } from './ui/RecommendedSection';
export { default as KeyboardShortcuts } from './ui/KeyboardShortcuts';
export { default as SearchTriggerButton } from './ui/SearchTriggerButton';

// Hooks
export { useStockSearch } from './model/useStockSearch';
export { useSearchTrigger } from './model/useSearchTrigger';

// Types
export type { StockSearchResult, SearchModalProps, SearchInputProps, StockItemProps } from './model/types';

// Utils
export { searchStocks, getRecommendedStocks, formatPrice, formatChangeRate, getChangeRateColorClass } from './lib/searchUtils';
export { createKeyboardNavigationHandler, createEscapeHandler, createSearchTriggerHandler } from './lib/keyboardUtils';
export type { KeyboardHandler, DocumentKeyboardHandler } from './lib/keyboardUtils';

// Constants
export { SEARCH_CONFIG, SEARCH_PLACEHOLDERS, KEYBOARD_SHORTCUTS } from './model/constants';
