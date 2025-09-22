export interface StockSearchResult {
  stockCode: string;
  companyName: string;
  price?: number;
  changeRate?: number;
  change?: number;
}

export interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export interface SearchInputProps {
  value: string;
  onChange: (value: string) => void;
  onKeyDown: (e: React.KeyboardEvent) => void;
  placeholder?: string;
  className?: string;
}

export interface StockItemProps {
  stock: StockSearchResult;
  isSelected: boolean;
  onClick: (stock: StockSearchResult) => void;
  showPrice?: boolean;
}
