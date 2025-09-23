import { renderHook, act } from '@testing-library/react';
import { useOverlay } from './useOverlay';

describe('useOverlay', () => {
  test('초기값이 true로 설정된다', () => {
    const { result } = renderHook(() => useOverlay());

    expect(result.current.isVisible).toBe(true);
  });

  test('초기값을 false로 설정할 수 있다', () => {
    const { result } = renderHook(() => useOverlay({ initialVisible: false }));

    expect(result.current.isVisible).toBe(false);
  });

  test('show 함수가 오버레이를 표시한다', () => {
    const { result } = renderHook(() => useOverlay({ initialVisible: false }));

    expect(result.current.isVisible).toBe(false);

    act(() => {
      result.current.show();
    });

    expect(result.current.isVisible).toBe(true);
  });

  test('hide 함수가 오버레이를 숨긴다', () => {
    const { result } = renderHook(() => useOverlay({ initialVisible: true }));

    expect(result.current.isVisible).toBe(true);

    act(() => {
      result.current.hide();
    });

    expect(result.current.isVisible).toBe(false);
  });

  test('toggle 함수가 오버레이 상태를 토글한다', () => {
    const { result } = renderHook(() => useOverlay({ initialVisible: false }));

    expect(result.current.isVisible).toBe(false);

    act(() => {
      result.current.toggle();
    });

    expect(result.current.isVisible).toBe(true);

    act(() => {
      result.current.toggle();
    });

    expect(result.current.isVisible).toBe(false);
  });

  test('여러 번 호출해도 안정적으로 작동한다', () => {
    const { result } = renderHook(() => useOverlay());

    // show를 여러 번 호출
    act(() => {
      result.current.show();
      result.current.show();
      result.current.show();
    });

    expect(result.current.isVisible).toBe(true);

    // hide를 여러 번 호출
    act(() => {
      result.current.hide();
      result.current.hide();
      result.current.hide();
    });

    expect(result.current.isVisible).toBe(false);
  });
});
