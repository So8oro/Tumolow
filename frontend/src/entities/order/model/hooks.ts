import { useState } from 'react';
import { toast } from 'sonner';
import { createOrder, modifyOrder, cancelOrder } from '../api/orderApi';
import { OrderRequest, OrderResponse, OrderModifyRequest } from './types';

/**
 * 주문 생성 훅
 */
export const useCreateOrder = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const createOrderMutation = async (
    orderData: OrderRequest,
  ): Promise<OrderResponse | null> => {
    setIsLoading(true);
    setError(null);

    try {
      const result = await createOrder(orderData);

      // 성공 toast 표시
      const sideText = orderData.side === 'BUY' ? '매수' : '매도';
      const priceText =
        orderData.priceType === 'MARKET'
          ? '시장가'
          : `${orderData.orderPrice?.toLocaleString()}원`;

      toast.success(`${sideText} 주문이 접수되었습니다`, {
        description: `${priceText} ${orderData.orderQty}주`,
        duration: 3000,
      });

      return result;
    } catch (err) {
      const error = err as Error;
      setError(error);

      // 에러 toast 표시
      const sideText = orderData.side === 'BUY' ? '매수' : '매도';
      toast.error(`${sideText} 주문 실패`, {
        description: error.message || '주문 처리 중 오류가 발생했습니다.',
        duration: 3000,
      });

      return null;
    } finally {
      setIsLoading(false);
    }
  };

  return {
    createOrder: createOrderMutation,
    isLoading,
    error,
  };
};

/**
 * 주문 수정 훅
 */
export const useModifyOrder = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const modifyOrderMutation = async (
    orderId: number,
    modifyData: OrderModifyRequest,
  ): Promise<OrderResponse | null> => {
    setIsLoading(true);
    setError(null);

    try {
      const result = await modifyOrder(orderId, modifyData);
      return result;
    } catch (err) {
      const error = err as Error;
      setError(error);
      return null;
    } finally {
      setIsLoading(false);
    }
  };

  return {
    modifyOrder: modifyOrderMutation,
    isLoading,
    error,
  };
};

/**
 * 주문 취소 훅
 */
export const useCancelOrder = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const cancelOrderMutation = async (
    orderId: number,
  ): Promise<OrderResponse | null> => {
    setIsLoading(true);
    setError(null);

    try {
      const result = await cancelOrder(orderId);
      return result;
    } catch (err) {
      const error = err as Error;
      setError(error);
      return null;
    } finally {
      setIsLoading(false);
    }
  };

  return {
    cancelOrder: cancelOrderMutation,
    isLoading,
    error,
  };
};
