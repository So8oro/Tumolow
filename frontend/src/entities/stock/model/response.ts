interface getStockMetadataResponse {
  stockCode: string;
  price: number;
  standard: number;
  change: number;
  changeRate: number;
}

interface getStockInitialCandleResponse {
  Out: Array<{
    baseTime: string;
    stockCode: string;
    volume: number;
    low: number;
    open: number;
    close: number;
    high: number;
  }>;
}

interface OrderBookItem {
  price: number;
  qty: number;
  delta: number;
}

interface getOrderBookResponse {
  stockCode: string;
  baseTime: number;
  Ask: Record<string, OrderBookItem>;
  Buy: Record<string, OrderBookItem>;
}

export type {
  getStockMetadataResponse,
  getStockInitialCandleResponse,
  getOrderBookResponse,
  OrderBookItem,
};
