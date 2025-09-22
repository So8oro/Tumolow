export interface RecentStockData {
  stockCode: string;
  price: number;
  change: number;
  changeRate: number;
}

export interface RecentStockResponse {
  Out: Array<RecentStockData>;
}
