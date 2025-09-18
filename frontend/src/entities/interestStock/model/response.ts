export interface InterestStockData {
  stockCode: string;
  price: number;
  change: number;
  changeRate: number;
}

export interface InterestStockResponse {
  Out: Array<InterestStockData>;
}
