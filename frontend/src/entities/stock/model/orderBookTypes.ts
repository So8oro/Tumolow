export type OrderBookSide = 'ask' | 'bid';

export interface OrderBookRowData {
  key: string;
  side: OrderBookSide;
  price: number;
  qty: number;
  delta: number;
}

export interface OrderBookVolumeBarProps {
  side: OrderBookSide;
  percentage: number;
  className?: string;
}

export interface OrderBookPriceProps {
  side: OrderBookSide;
  price: number;
  basePrice: number;
}

export interface OrderBookQtyProps {
  side: OrderBookSide;
  qty: number;
}
