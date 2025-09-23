/**
 * 자산 관련 포맷팅 유틸리티 함수들
 */

/**
 * 숫자를 한국 원화 형식으로 포맷팅합니다.
 */
export const formatCurrency = (amount: number): string => {
  return amount.toLocaleString('ko-KR');
};

/**
 * 숫자를 한국 원화 형식으로 포맷팅하고 '원' 단위를 추가합니다.
 */
export const formatCurrencyWithUnit = (amount: number): string => {
  return `${formatCurrency(amount)}원`;
};

/**
 * 퍼센트를 포맷팅합니다.
 */
export const formatPercent = (percent: number, decimals = 1): string => {
  return `${percent.toFixed(decimals)}%`;
};

/**
 * 수익률을 포맷팅합니다 (부호 포함).
 */
export const formatProfitPercent = (percent: number, decimals = 1): string => {
  const sign = percent >= 0 ? '+' : '';
  return `${sign}${formatPercent(percent, decimals)}`;
};

/**
 * 수익금을 포맷팅합니다 (부호 포함).
 */
export const formatProfitAmount = (amount: number): string => {
  const sign = amount >= 0 ? '+' : '';
  return `${sign}${formatCurrency(amount)}원`;
};

/**
 * 수익률과 수익금을 함께 포맷팅합니다.
 */
export const formatProfit = (amount: number, percent: number, decimals = 1): string => {
  return `${formatProfitAmount(amount)} (${formatProfitPercent(percent, decimals)})`;
};
