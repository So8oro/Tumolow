import { api } from '@/shared/api/api';
import { handleFetchError } from '@/shared';
import {
  OrderRequest,
  OrderResponse,
  OrderModifyRequest,
  OrderHistoryResponse,
} from '@/entities/order/model/types';

const BASE_URL = '/api/orders';

/**
 * 주문 생성 API
 */
export const createOrder = async (
  orderData: OrderRequest,
): Promise<OrderResponse | null> => {
  try {
    const response = await api.post<OrderResponse>(BASE_URL, orderData);
    return response.data;
  } catch (error) {
    handleFetchError(error, '주문 생성에 실패했습니다');
    return null;
  }
};

/**
 * 주문 수정 API
 */
export const modifyOrder = async (
  orderId: number,
  modifyData: OrderModifyRequest,
): Promise<OrderResponse | null> => {
  try {
    const response = await api.put<OrderResponse>(
      `${BASE_URL}/${orderId}`,
      modifyData,
    );
    return response.data;
  } catch (error) {
    handleFetchError(error, '주문 수정에 실패했습니다');
    return null;
  }
};

/**
 * 주문 취소 API
 */
export const cancelOrder = async (
  orderId: number,
): Promise<OrderResponse | null> => {
  try {
    const response = await api.delete<OrderResponse>(`${BASE_URL}/${orderId}`);
    return response.data;
  } catch (error) {
    handleFetchError(error, '주문 취소에 실패했습니다');
    return null;
  }
};

/**
 * 주문 내역 조회 API
 */
export const getOrderHistory = async (
  stockCode?: string,
): Promise<OrderHistoryResponse | null> => {
  try {
    const params = stockCode ? { stockCode } : {};
    const response = await api.get<OrderHistoryResponse>(BASE_URL, { params });
    return response.data;
  } catch (error) {
    handleFetchError(error, '주문 내역을 불러올 수 없습니다');
    return null;
  }
};
