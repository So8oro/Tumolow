import { OrderStatus, OrderSide } from '@/entities/order/model/types';

/**
 * 주문 상태에 따른 텍스트 반환
 */
export const getStatusText = (status: OrderStatus): string => {
  switch (status) {
    case 'PENDING':
      return '미체결';
    case 'FILLED':
      return '체결됨';
    case 'CANCELLED':
      return '취소됨';
    case 'PARTIAL_FILLED':
      return '부분체결';
    default:
      return status;
  }
};

/**
 * 주문 상태에 따른 색상 클래스 반환
 */
export const getStatusColor = (status: OrderStatus): string => {
  switch (status) {
    case 'PENDING':
      return 'text-yellow-600 bg-yellow-50';
    case 'FILLED':
      return 'text-green-600 bg-green-50';
    case 'CANCELLED':
      return 'text-red-600 bg-red-50';
    case 'PARTIAL_FILLED':
      return 'text-blue-600 bg-blue-50';
    default:
      return 'text-gray-600 bg-gray-50';
  }
};

/**
 * 매수/매도에 따른 텍스트 반환
 */
export const getSideText = (side: OrderSide): string => {
  return side === 'BUY' ? '매수' : '매도';
};

/**
 * 매수/매도에 따른 텍스트 색상 반환
 */
export const getSideColor = (side: OrderSide): string => {
  return side === 'BUY' ? 'text-red-600' : 'text-blue-600';
};

/**
 * 매수/매도에 따른 배경 색상 반환
 */
export const getSideBgColor = (side: OrderSide): string => {
  return side === 'BUY'
    ? 'bg-red-50 border-red-200'
    : 'bg-blue-50 border-blue-200';
};

/**
 * 가격을 포맷팅하여 반환
 */
export const formatPrice = (price: number): string => {
  return price.toLocaleString();
};

/**
 * 시간을 포맷팅하여 반환
 */
export const formatTime = (timestamp: number): string => {
  return new Date(timestamp).toLocaleString('ko-KR', {
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
};

/**
 * 주문이 취소 가능한지 확인
 */
export const isOrderCancellable = (status: OrderStatus): boolean => {
  return status === 'PENDING';
};
