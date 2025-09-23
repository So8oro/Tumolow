import { api } from '@/shared/api/api';
import {
  OrderRequest,
  OrderResponse,
  OrderModifyRequest,
  OrderHistoryResponse,
} from '../model/types';

const BASE_URL = '/api/orders';

/**
 * 주문 생성 API
 */
export const createOrder = async (
  orderData: OrderRequest,
): Promise<OrderResponse> => {
  const response = await api.post<OrderResponse>(BASE_URL, orderData);
  return response.data;
};

/**
 * 주문 수정 API
 */
export const modifyOrder = async (
  orderId: number,
  modifyData: OrderModifyRequest,
): Promise<OrderResponse> => {
  const response = await api.put<OrderResponse>(
    `${BASE_URL}/${orderId}`,
    modifyData,
  );
  return response.data;
};

/**
 * 주문 취소 API
 */
export const cancelOrder = async (orderId: number): Promise<OrderResponse> => {
  const response = await api.delete<OrderResponse>(`${BASE_URL}/${orderId}`);
  return response.data;
};

/**
 * 주문 내역 조회 API
 */
export const getOrderHistory = async (
  stockCode?: string,
): Promise<OrderHistoryResponse> => {
  const params = stockCode ? { stockCode } : {};
  const response = await api.get<OrderHistoryResponse>(BASE_URL, { params });
  return response.data;
};
