import { renderHook, act } from '@testing-library/react';
import { useOrderStore } from '../orderStore';

describe('useOrderStore', () => {
  beforeEach(() => {
    // 각 테스트 전에 스토어 상태 초기화
    useOrderStore.getState().resetOrderPrice();
  });

  it('초기 상태가 올바르게 설정된다', () => {
    const { result } = renderHook(() => useOrderStore());
    
    expect(result.current.orderPrice).toBe(0);
  });

  it('setOrderPrice로 가격을 설정할 수 있다', () => {
    const { result } = renderHook(() => useOrderStore());
    
    act(() => {
      result.current.setOrderPrice(50000);
    });
    
    expect(result.current.orderPrice).toBe(50000);
  });

  it('resetOrderPrice로 가격을 초기화할 수 있다', () => {
    const { result } = renderHook(() => useOrderStore());
    
    // 먼저 가격 설정
    act(() => {
      result.current.setOrderPrice(75000);
    });
    
    expect(result.current.orderPrice).toBe(75000);
    
    // 가격 초기화
    act(() => {
      result.current.resetOrderPrice();
    });
    
    expect(result.current.orderPrice).toBe(0);
  });

  it('여러 번 가격을 변경할 수 있다', () => {
    const { result } = renderHook(() => useOrderStore());
    
    act(() => {
      result.current.setOrderPrice(100000);
    });
    expect(result.current.orderPrice).toBe(100000);
    
    act(() => {
      result.current.setOrderPrice(80000);
    });
    expect(result.current.orderPrice).toBe(80000);
    
    act(() => {
      result.current.setOrderPrice(120000);
    });
    expect(result.current.orderPrice).toBe(120000);
  });
});
