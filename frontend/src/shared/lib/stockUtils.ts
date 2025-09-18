/**
 * 주식 관련 유틸리티 함수들
 */

/**
 * 주식 가격을 한국 원화 형식으로 포맷팅
 */
export const formatStockPrice = (price: number): string => {
  return new Intl.NumberFormat("ko-KR").format(price) + "원";
};

/**
 * 등락률을 퍼센트 형식으로 포맷팅
 */
export const formatChangeRate = (changeRate: number): string => {
  const formatted = changeRate.toFixed(2);
  return `${changeRate > 0 ? '+' : ''}${formatted}%`;
};

/**
 * 거래량을 천 단위 구분자로 포맷팅
 */
export const formatVolume = (volume: number): string => {
  return `${volume.toLocaleString()}주`;
};

/**
 * 거래대금을 억원 단위로 포맷팅
 */
export const formatTradingAmount = (price: number, volume: number): string => {
  const amount = price * volume;
  const amountInHundredMillion = amount / 100000000;
  return `${amountInHundredMillion.toFixed(0)}억원`;
};

/**
 * 등락률에 따른 색상 클래스 반환
 */
export const getChangeRateColorClass = (changeRate: number): string => {
  return changeRate > 0 ? "text-red-500" : "text-blue-500";
};

/**
 * 주식 데이터 배열을 페이지 단위로 분할
 */
export const paginateData = <T>(
  data: T[], 
  currentPage: number, 
  itemsPerPage: number
): T[] => {
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  return data.slice(startIndex, endIndex);
};

/**
 * 총 페이지 수 계산
 */
export const calculateTotalPages = (totalItems: number, itemsPerPage: number): number => {
  return Math.ceil(totalItems / itemsPerPage);
};

