/**
 * 자산 관련 타입 정의
 */

// 예수금 조회 API 응답 타입
export interface CashBalanceResponse {
  cashBalance: number;
}

// 보유종목 API 응답 타입
export interface HoldingsResponse {
  Out: HoldingItem[];
}

export interface HoldingItem {
  stockCode: string;
  price: number;
  avgPrice: number;
  qty: number;
  changePercent: number;
}

// 자산 계산 결과 타입은 lib/assetUtils.ts에서 정의됩니다.
