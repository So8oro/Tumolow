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

export type { getStockMetadataResponse, getStockInitialCandleResponse };
