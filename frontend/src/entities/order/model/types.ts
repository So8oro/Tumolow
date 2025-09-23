/**
 * 주문 관련 타입 정의
 */

export type OrderSide = 'BUY' | 'SELL';
export type OrderType = 'NORMAL' | 'RESERVED';
export type PriceType = 'MARKET' | 'LIMIT';
export type OrderStatus = 'PENDING' | 'FILLED' | 'CANCELLED' | 'PARTIAL_FILLED';

/**
 * 주문 요청 데이터
 */
export interface OrderRequest {
  stockCode: string;
  side: OrderSide;
  orderType: OrderType;
  priceType: PriceType;
  orderPrice?: number; // 지정가 주문 시 필요
  orderQty: number;
}

/**
 * 주문 응답 데이터
 */
export interface OrderResponse {
  orderId: number;
  side: OrderSide;
  orderType: OrderType;
  priceType: PriceType;
  orderPrice: number;
  orderQty: number;
  stockCode: string;
  orderTime: number;
  status?: OrderStatus;
}

/**
 * 주문 내역 조회 응답 데이터
 */
export interface OrderHistoryItem {
  orderId: number;
  side: OrderSide;
  orderType: OrderType;
  priceType: PriceType;
  orderPrice: number;
  orderQty: number;
  stockCode: string;
  status: OrderStatus;
  execPrice?: number;
  execQty?: number;
  execTotPrice?: number;
  orderTime: number;
  execTime?: number;
}

/**
 * 주문 내역 조회 응답
 */
export interface OrderHistoryResponse {
  Out: OrderHistoryItem[];
}

/**
 * 주문 수정 요청 데이터
 */
export interface OrderModifyRequest {
  orderPrice: number;
  orderQty: number;
}

/**
 * 주문 컴포넌트 Props
 */
export interface OrderFormProps {
  stockCode: string;
  currentPrice?: number;
  onOrderSuccess?: (order: OrderResponse) => void;
  className?: string;
}
