/**
 * 숫자 포맷팅 유틸리티 함수들
 */

/**
 * 가격을 천 단위 구분자와 함께 포맷팅
 * @param price 가격
 * @returns 포맷팅된 가격 문자열
 */
export const formatPrice = (price?: number | null): string => {
  if (typeof price !== 'number' || Number.isNaN(price)) return '-';
  return price.toLocaleString();
};

/**
 * 수량을 천 단위 구분자와 함께 포맷팅
 * @param quantity 수량
 * @returns 포맷팅된 수량 문자열
 */
export const formatQuantity = (quantity?: number | null): string => {
  if (typeof quantity !== 'number' || Number.isNaN(quantity)) return '-';
  return quantity.toLocaleString();
};

/**
 * 타임스탬프를 HH:MM 형식으로 포맷팅
 * @param timestamp 밀리초 타임스탬프
 * @returns HH:MM 형식의 시간 문자열
 */
export const formatTime = (timestamp?: number | string | null): string => {
  if (timestamp === null || timestamp === undefined) return '-';
  const date = new Date(timestamp as any);
  if (isNaN(date.getTime())) return '-';
  const hours = date.getHours().toString().padStart(2, '0');
  const minutes = date.getMinutes().toString().padStart(2, '0');
  return `${hours}:${minutes}`;
};

/**
 * 가격 변동률 계산
 * @param currentPrice 현재 가격
 * @param basePrice 기준 가격
 * @returns 변동금액과 변동률 객체
 */
export const calculatePriceChange = (
  currentPrice: number,
  basePrice: number,
) => {
  const change = currentPrice - basePrice;
  const rate = (change / basePrice) * 100;
  return { change, rate };
};

/**
 * 가격 변동에 따른 색상 클래스 반환
 * @param change 변동금액
 * @returns 색상 클래스 문자열
 */
export const getPriceChangeColorClass = (change: number): string => {
  if (change > 0) return 'text-red-600';
  if (change < 0) return 'text-blue-600';
  return 'text-gray-900';
};

/**
 * 가격 변동률에 따른 색상 클래스 반환
 * @param change 변동금액
 * @returns 색상 클래스 문자열
 */
export const getPriceChangeRateColorClass = (change: number): string => {
  if (change > 0) return 'text-red-600';
  if (change < 0) return 'text-blue-600';
  return 'text-gray-500';
};
