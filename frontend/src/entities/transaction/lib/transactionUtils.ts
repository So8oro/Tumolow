/**
 * 거래내역 관련 유틸리티 함수들
 */

/**
 * 타임스탬프를 한국어 형식의 날짜/시간 문자열로 변환
 */
export const formatDateTime = (timestamp: number): string => {
  return new Date(timestamp).toLocaleString('ko-KR', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
};

/**
 * 가격을 한국어 형식으로 포맷팅
 */
export const formatPrice = (price: number): string => {
  return price.toLocaleString('ko-KR');
};

/**
 * 수량을 한국어 형식으로 포맷팅
 */
export const formatQuantity = (qty: number): string => {
  return qty.toLocaleString('ko-KR');
};

/**
 * 거래 상태를 한국어로 변환
 */
export const getStatusText = (status: string): string => {
  const statusMap: Record<string, string> = {
    FILLED: '체결',
    PENDING: '대기',
    CANCELLED: '취소',
  };
  return statusMap[status] || status;
};

/**
 * 매수/매도를 한국어로 변환
 */
export const getSideText = (side: string): string => {
  const sideMap: Record<string, string> = {
    BUY: '매수',
    SELL: '매도',
  };
  return sideMap[side] || side;
};

/**
 * 주문 타입을 한국어로 변환
 */
export const getOrderTypeText = (type: string): string => {
  const typeMap: Record<string, string> = {
    NORMAL: '일반',
    RESERVED: '예약',
  };
  return typeMap[type] || type;
};

/**
 * 가격 타입을 한국어로 변환
 */
export const getPriceTypeText = (type: string): string => {
  const typeMap: Record<string, string> = {
    MARKET: '시장가',
    LIMIT: '지정가',
  };
  return typeMap[type] || type;
};

/**
 * 거래 상태에 따른 색상 클래스 반환
 */
export const getStatusColor = (status: string): string => {
  const colorMap: Record<string, string> = {
    FILLED: 'text-green-600',
    PENDING: 'text-yellow-600',
    CANCELLED: 'text-gray-600',
  };
  return colorMap[status] || 'text-gray-600';
};

/**
 * 매수/매도에 따른 색상 클래스 반환
 */
export const getSideColor = (side: string): string => {
  const colorMap: Record<string, string> = {
    BUY: 'text-blue-600',
    SELL: 'text-red-600',
  };
  return colorMap[side] || 'text-gray-600';
};
