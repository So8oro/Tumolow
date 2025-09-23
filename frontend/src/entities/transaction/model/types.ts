/**
 * 거래내역 관련 타입 정의
 */

// 필터 타입
export type FilterType = 'ALL' | 'BUY' | 'SELL';

export interface Transaction {
  orderId: number;
  side: 'BUY' | 'SELL';
  orderType: 'NORMAL' | 'RESERVED';
  priceType: 'MARKET' | 'LIMIT';
  orderPrice: number;
  orderQty: number;
  stockCode: string;
  status: 'CANCELLED' | 'PENDING' | 'FILLED';
  execPrice?: number;
  execQty?: number;
  execTotPrice?: number;
  orderTime: number;
  execTime?: number;
}

export interface TransactionResponse {
  Out: Transaction[];
}

// 거래내역 필터링을 위한 타입
export interface TransactionFilters {
  side?: 'BUY' | 'SELL' | 'ALL';
  status?: 'CANCELLED' | 'PENDING' | 'FILLED' | 'ALL';
  dateRange?: {
    start: Date;
    end: Date;
  };
}

// 주식 정보를 위한 타입 (거래내역에서 사용)
export interface StockInfo {
  code: string;
  name: string;
  market: 'KOSPI' | 'KOSDAQ';
}
