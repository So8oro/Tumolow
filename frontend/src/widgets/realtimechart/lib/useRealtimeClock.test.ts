import { renderHook, act } from '@testing-library/react';
import { useRealtimeClock } from './useRealtimeClock';

// 타이머 모킹
jest.useFakeTimers();

describe('useRealtimeClock', () => {
  beforeEach(() => {
    jest.clearAllTimers();
  });

  afterEach(() => {
    jest.runOnlyPendingTimers();
    jest.useRealTimers();
    jest.useFakeTimers();
  });

  test('초기 시간이 현재 시간으로 설정된다', () => {
    const mockDate = new Date('2023-01-01T00:00:00.000Z');
    jest.setSystemTime(mockDate);

    const { result } = renderHook(() => useRealtimeClock());

    expect(result.current.currentTime).toEqual(mockDate);
  });

  test('기본 1초 간격으로 시간이 업데이트된다', () => {
    const mockDate = new Date('2023-01-01T00:00:00.000Z');
    jest.setSystemTime(mockDate);

    const { result } = renderHook(() => useRealtimeClock());

    expect(result.current.currentTime).toEqual(mockDate);

    // 1초 후
    act(() => {
      jest.advanceTimersByTime(1000);
    });

    const newMockDate = new Date('2023-01-01T00:00:01.000Z');
    jest.setSystemTime(newMockDate);

    expect(result.current.currentTime).toEqual(newMockDate);
  });

  test('커스텀 업데이트 간격을 설정할 수 있다', () => {
    const mockDate = new Date('2023-01-01T00:00:00.000Z');
    jest.setSystemTime(mockDate);

    const { result } = renderHook(() =>
      useRealtimeClock({ updateInterval: 500 }),
    );

    expect(result.current.currentTime).toEqual(mockDate);

    // 500ms 후
    act(() => {
      jest.advanceTimersByTime(500);
    });

    const newMockDate = new Date('2023-01-01T00:00:00.500Z');
    jest.setSystemTime(newMockDate);

    expect(result.current.currentTime).toEqual(newMockDate);
  });

  test('컴포넌트 언마운트 시 타이머가 정리된다', () => {
    const mockDate = new Date('2023-01-01T00:00:00.000Z');
    jest.setSystemTime(mockDate);

    const { result, unmount } = renderHook(() => useRealtimeClock());

    expect(result.current.currentTime).toEqual(mockDate);

    // 컴포넌트 언마운트
    unmount();

    // 타이머가 정리되었는지 확인 (더 이상 업데이트가 없어야 함)
    act(() => {
      jest.advanceTimersByTime(2000);
    });

    // 시간이 변경되지 않았는지 확인
    expect(result.current.currentTime).toEqual(mockDate);
  });

  test('여러 번의 시간 업데이트가 정상적으로 작동한다', () => {
    const mockDate = new Date('2023-01-01T00:00:00.000Z');
    jest.setSystemTime(mockDate);

    const { result } = renderHook(() => useRealtimeClock());

    expect(result.current.currentTime).toEqual(mockDate);

    // 3초 후
    act(() => {
      jest.advanceTimersByTime(3000);
    });

    const newMockDate = new Date('2023-01-01T00:00:03.000Z');
    jest.setSystemTime(newMockDate);

    expect(result.current.currentTime).toEqual(newMockDate);
  });
});
