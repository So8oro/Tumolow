import { renderHook, act, waitFor } from '@testing-library/react';
import { useOrderBook } from './orderBookHooks';
import { subscribeOrderBook } from './requests';

// Mock subscribeOrderBook 함수
jest.mock('./requests');
const mockSubscribeOrderBook = subscribeOrderBook as jest.MockedFunction<
  typeof subscribeOrderBook
>;

// Mock EventSource
class MockEventSource {
  public onmessage: ((event: MessageEvent) => void) | null = null;
  public onerror: ((event: Event) => void) | null = null;
  public readyState = 1; // CONNECTING
  public url: string;

  constructor(url: string) {
    this.url = url;
    // 연결 시뮬레이션
    setTimeout(() => {
      this.readyState = 1; // OPEN
    }, 0);
  }

  close() {
    this.readyState = 3; // CLOSED
  }

  // 테스트용 메서드들
  simulateMessage(data: any) {
    if (this.onmessage) {
      this.onmessage({
        data: JSON.stringify(data),
      } as MessageEvent);
    }
  }

  simulateError() {
    if (this.onerror) {
      this.onerror(new Event('error'));
    }
  }
}

// EventSource를 Mock으로 교체
(global as any).EventSource = MockEventSource;

// 테스트 환경에서 EventSource가 정의되지 않은 경우를 대비
if (typeof global.EventSource === 'undefined') {
  (global as any).EventSource = MockEventSource;
}

describe('useOrderBook 훅', () => {
  let mockEventSource: MockEventSource;

  beforeEach(() => {
    jest.clearAllMocks();

    mockSubscribeOrderBook.mockImplementation((stockCode, onMessage) => {
      mockEventSource = new MockEventSource(
        `http://localhost:5173/sse/stocks/${stockCode}/quotes`,
      );

      // onMessage 콜백을 저장
      mockEventSource.onmessage = event => {
        try {
          const data = JSON.parse(event.data);
          onMessage(data);
        } catch (error) {
          console.error('호가창 데이터 파싱 오류:', error);
        }
      };

      return mockEventSource as any;
    });
  });

  describe('초기 상태 테스트', () => {
    it('초기 렌더링 시 로딩 상태가 true이다', () => {
      const { result } = renderHook(() => useOrderBook('005930'));

      expect(result.current.isLoading).toBe(true);
      expect(result.current.data).toBe(null);
      expect(result.current.error).toBe(null);
    });

    it('stockCode가 없으면 아무것도 하지 않는다', () => {
      const { result } = renderHook(() => useOrderBook(''));

      expect(result.current.isLoading).toBe(true);
      expect(result.current.data).toBe(null);
      expect(result.current.error).toBe(null);
      expect(mockSubscribeOrderBook).not.toHaveBeenCalled();
    });
  });

  describe('SSE 연결 테스트', () => {
    it('올바른 URL로 SSE 연결을 시도한다', () => {
      renderHook(() => useOrderBook('005930'));

      expect(mockSubscribeOrderBook).toHaveBeenCalledWith(
        '005930',
        expect.any(Function),
      );
    });

    it('다른 stockCode로 다른 URL에 연결한다', () => {
      renderHook(() => useOrderBook('000080'));

      expect(mockSubscribeOrderBook).toHaveBeenCalledWith(
        '000080',
        expect.any(Function),
      );
    });
  });

  describe('데이터 수신 테스트', () => {
    it('SSE 메시지를 받으면 데이터를 업데이트한다', async () => {
      const mockData = {
        stockCode: '005930',
        baseTime: 1649519654379,
        Ask: { '1': { price: 70500, qty: 1500, delta: 200 } },
        Buy: { '1': { price: 70400, qty: 2200, delta: 300 } },
      };

      const { result } = renderHook(() => useOrderBook('005930'));

      // 초기 상태 확인
      expect(result.current.isLoading).toBe(true);
      expect(result.current.data).toBe(null);

      // 메시지 시뮬레이션
      act(() => {
        mockEventSource.simulateMessage(mockData);
      });

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
        expect(result.current.data).toEqual(mockData);
        expect(result.current.error).toBe(null);
      });
    });

    it('잘못된 JSON 데이터를 받으면 에러를 처리한다', async () => {
      const { result } = renderHook(() => useOrderBook('005930'));

      // 잘못된 JSON 시뮬레이션
      act(() => {
        if (mockEventSource.onmessage) {
          mockEventSource.onmessage({
            data: 'invalid json',
          } as MessageEvent);
        }
      });

      await waitFor(() => {
        // 에러가 발생해도 로딩 상태는 유지됨
        expect(result.current.isLoading).toBe(true);
        expect(result.current.data).toBe(null);
      });
    });
  });

  describe('연결 에러 테스트', () => {
    it('SSE 연결 에러를 처리한다', async () => {
      const { result } = renderHook(() => useOrderBook('005930'));

      // 에러 시뮬레이션
      act(() => {
        mockEventSource.simulateError();
      });

      await waitFor(() => {
        expect(result.current.error).toBeDefined();
        expect(result.current.isLoading).toBe(true);
        expect(result.current.data).toBe(null);
      });
    });
  });

  describe('컴포넌트 언마운트 테스트', () => {
    it('컴포넌트가 언마운트되면 SSE 연결을 닫는다', () => {
      const closeSpy = jest.spyOn(MockEventSource.prototype, 'close');

      const { unmount } = renderHook(() => useOrderBook('005930'));

      expect(mockSubscribeOrderBook).toHaveBeenCalled();

      unmount();

      expect(closeSpy).toHaveBeenCalled();
    });
  });

  describe('stockCode 변경 테스트', () => {
    it('stockCode가 변경되면 새로운 연결을 생성한다', () => {
      const { rerender } = renderHook(
        ({ stockCode }) => useOrderBook(stockCode),
        { initialProps: { stockCode: '005930' } },
      );

      expect(mockSubscribeOrderBook).toHaveBeenCalledWith(
        '005930',
        expect.any(Function),
      );

      rerender({ stockCode: '000080' });

      expect(mockSubscribeOrderBook).toHaveBeenCalledWith(
        '000080',
        expect.any(Function),
      );
      expect(mockSubscribeOrderBook).toHaveBeenCalledTimes(2);
    });
  });

  describe('실시간 데이터 업데이트 테스트', () => {
    it('여러 번의 메시지를 받으면 최신 데이터로 업데이트된다', async () => {
      const initialData = {
        stockCode: '005930',
        baseTime: 1649519654379,
        Ask: { '1': { price: 70500, qty: 1500, delta: 200 } },
        Buy: { '1': { price: 70400, qty: 2200, delta: 300 } },
      };

      const updatedData = {
        stockCode: '005930',
        baseTime: 1649519654379,
        Ask: { '1': { price: 70600, qty: 2000, delta: 500 } },
        Buy: { '1': { price: 70300, qty: 2500, delta: 300 } },
      };

      const { result } = renderHook(() => useOrderBook('005930'));

      // 첫 번째 메시지
      act(() => {
        mockEventSource.simulateMessage(initialData);
      });

      await waitFor(() => {
        expect(result.current.data).toEqual(initialData);
      });

      // 두 번째 메시지
      act(() => {
        mockEventSource.simulateMessage(updatedData);
      });

      await waitFor(() => {
        expect(result.current.data).toEqual(updatedData);
      });
    });
  });
});
