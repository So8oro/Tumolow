import { create } from 'zustand';
import { devtools } from 'zustand/middleware';

interface OrderState {
  // 주문 가격 상태
  orderPrice: number;
  
  // 액션들
  setOrderPrice: (price: number) => void;
  resetOrderPrice: () => void;
}

/**
 * 주문 관련 전역 상태 스토어
 * 주문 가격을 전역으로 관리하여 호가창과 주문폼 간 연동
 */
export const useOrderStore = create<OrderState>()(
  devtools(
    (set) => ({
      // 초기 상태
      orderPrice: 0,
      
      // 액션들
      setOrderPrice: (price: number) => 
        set({ orderPrice: price }, false, 'setOrderPrice'),
      
      resetOrderPrice: () => 
        set({ orderPrice: 0 }, false, 'resetOrderPrice'),
    }),
    {
      name: 'order-store', // Redux DevTools에서 보여질 이름
    }
  )
);
