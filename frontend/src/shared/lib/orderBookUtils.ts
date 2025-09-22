/**
 * 호가창 관련 유틸리티 함수들
 */

// 숫자 포맷팅 (방어 코드 추가)
export const formatNumber = (n: number | undefined | null) => {
  if (n === undefined || n === null || isNaN(n)) return '0';
  return n.toLocaleString('ko-KR');
};

// 기준가격 계산 (방어 코드 추가)
export const getBasePrice = (data: any) => {
  if (!data) return 70000; // 기본값
  return data?.basePrice ?? data?.standard ?? data?.yesterday ?? 70000;
};

// 물량 비율 계산
export const calculateVolumePercentage = (
  qty: number,
  maxQty: number,
  maxPercentage: number = 50,
) => Math.min(maxPercentage, (qty / Math.max(1, maxQty)) * maxPercentage);

// 변동률 계산 (방어 코드 추가)
export const calculateChangeRate = (
  price: number | undefined | null,
  basePrice: number | undefined | null,
) => {
  if (
    price === undefined ||
    price === null ||
    isNaN(price) ||
    basePrice === undefined ||
    basePrice === null ||
    isNaN(basePrice) ||
    basePrice === 0
  ) {
    return { diffRate: 0, sign: '' };
  }
  const diffRate = ((price - basePrice) / basePrice) * 100;
  const sign = diffRate > 0 ? '+' : diffRate < 0 ? '' : '';
  return { diffRate, sign };
};
