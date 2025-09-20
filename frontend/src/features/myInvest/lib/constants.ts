/**
 * 마이페이지(투자) 관련 상수 정의
 */

// 계좌 정보
export const ACCOUNT_NUMBER = "177-01-075884";

// 자산 관련 상수
export const ASSET_ICONS = {
  STOCK: "📈",
  CASH: "💰",
  PORTFOLIO: "📊",
} as const;

export const ASSET_COLORS = {
  STOCK: "bg-red-500",
  CASH: "bg-blue-500",
  PORTFOLIO: "bg-green-500",
} as const;

// 페이지네이션 관련 상수
export const PAGINATION = {
  DEFAULT_ITEMS_PER_PAGE: 8,
  ASSETS_ITEMS_PER_PAGE: 8,
  TRANSACTIONS_ITEMS_PER_PAGE: 10,
} as const;

// 쿼리 키
export const QUERY_KEYS = {
  CASH_BALANCE: ['cashBalance'],
  HOLDINGS: ['holdings'],
  INTEREST_STOCK: ['interestStock'],
  ME: ['me'],
} as const;

// 에러 메시지
export const ERROR_MESSAGES = {
  DATA_LOAD_FAILED: "데이터를 불러올 수 없습니다",
  UNKNOWN_ERROR: "알 수 없는 오류가 발생했습니다",
  NETWORK_ERROR: "네트워크 오류가 발생했습니다",
} as const;

// 성공 메시지
export const SUCCESS_MESSAGES = {
  DATA_LOADED: "데이터를 성공적으로 불러왔습니다",
  OPERATION_SUCCESS: "작업이 완료되었습니다",
} as const;
