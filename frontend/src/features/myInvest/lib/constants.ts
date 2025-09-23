/**
 * 마이페이지(투자) 관련 상수 정의
 */

// 계좌 정보
export const ACCOUNT_NUMBER = "177-01-075884";

// 자산 관련 아이콘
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
  MAX_ITEMS_PER_PAGE: 50
} as const;

// 에러 메시지
export const ERROR_MESSAGES = {
  DATA_LOAD_FAILED: "데이터를 불러올 수 없습니다",
  UNKNOWN_ERROR: "알 수 없는 오류가 발생했습니다",
  NETWORK_ERROR: "네트워크 오류가 발생했습니다",
} as const;

// 월별 옵션
export const MONTH_OPTIONS = [
  { value: '2025년 9월', label: '2025년 9월' },
  { value: '2025년 8월', label: '2025년 8월' },
  { value: '2025년 7월', label: '2025년 7월' },
  { value: '2025년 6월', label: '2025년 6월' },
  { value: '2025년 5월', label: '2025년 5월' },
  { value: '2025년 4월', label: '2025년 4월' },
] as const;

// 필터 탭 옵션
export const FILTER_TAB_OPTIONS = [
  { key: 'ALL', label: '전체' },
  { key: 'BUY', label: '매수' },
  { key: 'SELL', label: '매도' },
] as const;

// 로딩 메시지
export const LOADING_MESSAGES = {
  LOADING_MORE: "더 많은 거래내역을 불러오는 중...",
} as const;

// 빈 상태 메시지
export const EMPTY_STATE_MESSAGES = {
  NO_TRANSACTIONS: "거래내역이 없습니다",
  NO_BUY_TRANSACTIONS: "매수 거래내역이 없습니다",
  NO_SELL_TRANSACTIONS: "매도 거래내역이 없습니다",
} as const;

// 쿼리 키
export const QUERY_KEYS = {
  CASH_BALANCE: ['cashBalance'],
  HOLDINGS: ['holdings'],
  TRANSACTIONS: ['transactions'],
  INTEREST_STOCK: ['interestStock'],
  ME: ['me']
} as const;