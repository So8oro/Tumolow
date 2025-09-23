import { renderHook, act, waitFor } from '@testing-library/react';
import { toast } from 'sonner';
import {
  useCreateOrder,
  useModifyOrder,
  useCancelOrder,
  useOrderHistory,
} from './hooks';
import {
  createOrder,
  modifyOrder,
  cancelOrder,
  getOrderHistory,
} from '../api/orderApi';
import { OrderRequest, OrderModifyRequest } from './types';

// API 함수들 모킹
jest.mock('../api/orderApi');
jest.mock('sonner', () => ({
  toast: {
    success: jest.fn(),
    error: jest.fn(),
  },
}));

const mockCreateOrder = createOrder as jest.MockedFunction<typeof createOrder>;
const mockModifyOrder = modifyOrder as jest.MockedFunction<typeof modifyOrder>;
const mockCancelOrder = cancelOrder as jest.MockedFunction<typeof cancelOrder>;
const mockGetOrderHistory = getOrderHistory as jest.MockedFunction<
  typeof getOrderHistory
>;

describe('Order Hooks', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('useCreateOrder', () => {
    const mockOrderData: OrderRequest = {
      stockCode: '005930',
      side: 'BUY',
      orderType: 'NORMAL',
      priceType: 'LIMIT',
      orderPrice: 75000,
      orderQty: 10,
    };

    const mockOrderResponse = {
      orderId: 123456,
      side: 'BUY' as const,
      orderType: 'NORMAL' as const,
      priceType: 'LIMIT' as const,
      orderPrice: 75000,
      orderQty: 10,
      stockCode: '005930',
      orderTime: Date.now(),
      status: 'PENDING' as const,
    };

    it('주문 생성 성공 시 성공 토스트를 표시한다', async () => {
      mockCreateOrder.mockResolvedValue(mockOrderResponse);

      const { result } = renderHook(() => useCreateOrder());

      await act(async () => {
        const response = await result.current.createOrder(mockOrderData);
        expect(response).toEqual(mockOrderResponse);
      });

      expect(mockCreateOrder).toHaveBeenCalledWith(mockOrderData);
      expect(toast.success).toHaveBeenCalledWith('매수 주문이 접수되었습니다', {
        description: '75,000원 10주',
        duration: 3000,
      });
    });

    it('주문 생성 실패 시 에러 토스트를 표시한다', async () => {
      const error = new Error('주문 생성 실패');
      mockCreateOrder.mockRejectedValue(error);

      const { result } = renderHook(() => useCreateOrder());

      await act(async () => {
        const response = await result.current.createOrder(mockOrderData);
        expect(response).toBeNull();
      });

      expect(toast.error).toHaveBeenCalledWith('매수 주문 실패', {
        description: '주문 생성 실패',
        duration: 3000,
      });
    });

    it('로딩 상태를 올바르게 관리한다', async () => {
      let resolvePromise: (value: any) => void;
      const promise = new Promise(resolve => {
        resolvePromise = resolve;
      });
      mockCreateOrder.mockReturnValue(promise as any);

      const { result } = renderHook(() => useCreateOrder());

      expect(result.current.isLoading).toBe(false);

      act(() => {
        result.current.createOrder(mockOrderData);
      });

      expect(result.current.isLoading).toBe(true);

      await act(async () => {
        resolvePromise!(mockOrderResponse);
        await promise;
      });

      expect(result.current.isLoading).toBe(false);
    });
  });

  describe('useModifyOrder', () => {
    const mockModifyData: OrderModifyRequest = {
      orderPrice: 76000,
      orderQty: 15,
    };

    const mockOrderResponse = {
      orderId: 123456,
      side: 'BUY' as const,
      orderType: 'NORMAL' as const,
      priceType: 'LIMIT' as const,
      orderPrice: 76000,
      orderQty: 15,
      stockCode: '005930',
      orderTime: Date.now(),
      status: 'PENDING' as const,
    };

    it('주문 수정 성공 시 올바른 응답을 반환한다', async () => {
      mockModifyOrder.mockResolvedValue(mockOrderResponse);

      const { result } = renderHook(() => useModifyOrder());

      await act(async () => {
        const response = await result.current.modifyOrder(
          123456,
          mockModifyData,
        );
        expect(response).toEqual(mockOrderResponse);
      });

      expect(mockModifyOrder).toHaveBeenCalledWith(123456, mockModifyData);
    });

    it('주문 수정 실패 시 null을 반환한다', async () => {
      const error = new Error('주문 수정 실패');
      mockModifyOrder.mockRejectedValue(error);

      const { result } = renderHook(() => useModifyOrder());

      await act(async () => {
        const response = await result.current.modifyOrder(
          123456,
          mockModifyData,
        );
        expect(response).toBeNull();
      });
    });
  });

  describe('useCancelOrder', () => {
    const mockOrderResponse = {
      orderId: 123456,
      side: 'BUY' as const,
      orderType: 'NORMAL' as const,
      priceType: 'LIMIT' as const,
      orderPrice: 75000,
      orderQty: 10,
      stockCode: '005930',
      orderTime: Date.now(),
      status: 'CANCELLED' as const,
    };

    it('주문 취소 성공 시 성공 토스트를 표시한다', async () => {
      mockCancelOrder.mockResolvedValue(mockOrderResponse);

      const { result } = renderHook(() => useCancelOrder());

      await act(async () => {
        const response = await result.current.cancelOrder(123456);
        expect(response).toEqual(mockOrderResponse);
      });

      expect(mockCancelOrder).toHaveBeenCalledWith(123456);
      expect(toast.success).toHaveBeenCalledWith('주문이 취소되었습니다', {
        description: '주문번호: 123456',
        duration: 3000,
      });
    });

    it('주문 취소 실패 시 에러 토스트를 표시한다', async () => {
      const error = new Error('주문 취소 실패');
      mockCancelOrder.mockRejectedValue(error);

      const { result } = renderHook(() => useCancelOrder());

      await act(async () => {
        const response = await result.current.cancelOrder(123456);
        expect(response).toBeNull();
      });

      expect(toast.error).toHaveBeenCalledWith('주문 취소 실패', {
        description: '주문 취소 실패',
        duration: 3000,
      });
    });
  });

  describe('useOrderHistory', () => {
    const mockOrderHistory = {
      Out: [
        {
          orderId: 123456,
          side: 'BUY' as const,
          orderType: 'NORMAL' as const,
          priceType: 'LIMIT' as const,
          orderPrice: 75000,
          orderQty: 10,
          stockCode: '005930',
          status: 'PENDING' as const,
          orderTime: Date.now(),
        },
      ],
    };

    it('주문 내역 조회 성공 시 데이터를 설정한다', async () => {
      mockGetOrderHistory.mockResolvedValue(mockOrderHistory);

      const { result } = renderHook(() => useOrderHistory('005930'));

      await act(async () => {
        await result.current.refetch();
      });

      expect(mockGetOrderHistory).toHaveBeenCalledWith('005930');
      expect(result.current.data).toEqual(mockOrderHistory.Out);
      expect(result.current.isLoading).toBe(false);
      expect(result.current.error).toBeNull();
    });

    it('주문 내역 조회 실패 시 에러를 설정한다', async () => {
      const error = new Error('주문 내역 조회 실패');
      mockGetOrderHistory.mockRejectedValue(error);

      const { result } = renderHook(() => useOrderHistory());

      await act(async () => {
        await result.current.refetch();
      });

      expect(result.current.data).toEqual([]);
      expect(result.current.error).toEqual(error);
      expect(result.current.isLoading).toBe(false);
    });

    it('stockCode가 없을 때 전체 주문 내역을 조회한다', async () => {
      mockGetOrderHistory.mockResolvedValue(mockOrderHistory);

      const { result } = renderHook(() => useOrderHistory());

      await act(async () => {
        await result.current.refetch();
      });

      expect(mockGetOrderHistory).toHaveBeenCalledWith(undefined);
    });
  });
});
