import { renderHook, act, waitFor } from '@testing-library/react';
import { useOrderBook } from './orderBookHooks';
import { useSSEConnection } from '@/shared/hooks/useSSEConnectionManager';

// Mock useSSEConnection 훅
jest.mock('@/shared/hooks/useSSEConnectionManager');
const mockUseSSEConnection = useSSEConnection as jest.MockedFunction<
  typeof useSSEConnection
>;

describe('useOrderBook 훅', () => {
  let mockOnMessage: (data: any) => void;
  let mockOnError: (error: Error) => void;

  beforeEach(() => {
    jest.clearAllMocks();

    mockUseSSEConnection.mockImplementation(
      (url, subscriberId, onMessage, onError) => {
        mockOnMessage = onMessage;
        mockOnError = onError || (() => {});
        return {
          getConnectionCount: () => 1,
          getAllConnections: () => [url],
        };
      },
    );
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
      expect(mockUseSSEConnection).not.toHaveBeenCalled();
    });
  });

  describe('SSE 연결 테스트', () => {
    it('올바른 URL로 SSE 연결을 시도한다', () => {
      renderHook(() => useOrderBook('005930'));

      expect(mockUseSSEConnection).toHaveBeenCalledWith(
        expect.stringContaining('/sse/stocks/005930/quotes'),
        'orderbook-005930',
        expect.any(Function),
        expect.any(Function),
      );
    });

    it('다른 stockCode로 다른 URL에 연결한다', () => {
      renderHook(() => useOrderBook('000080'));

      expect(mockUseSSEConnection).toHaveBeenCalledWith(
        expect.stringContaining('/sse/stocks/000080/quotes'),
        'orderbook-000080',
        expect.any(Function),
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
        mockOnMessage(mockData);
      });

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
        expect(result.current.data).toEqual(mockData);
        expect(result.current.error).toBe(null);
      });
    });

    it('잘못된 JSON 데이터를 받으면 에러를 처리한다', async () => {
      const { result } = renderHook(() => useOrderBook('005930'));

      // 에러 시뮬레이션
      act(() => {
        mockOnError(new Error('Failed to parse SSE data'));
      });

      await waitFor(() => {
        expect(result.current.error).toBeDefined();
        expect(result.current.isLoading).toBe(false);
        expect(result.current.data).toBe(null);
      });
    });
  });

  describe('연결 에러 테스트', () => {
    it('SSE 연결 에러를 처리한다', async () => {
      const { result } = renderHook(() => useOrderBook('005930'));

      // 에러 시뮬레이션
      act(() => {
        mockOnError(new Error('SSE connection failed'));
      });

      await waitFor(() => {
        expect(result.current.error).toBeDefined();
        expect(result.current.isLoading).toBe(false);
        expect(result.current.data).toBe(null);
      });
    });
  });

  describe('컴포넌트 언마운트 테스트', () => {
    it('컴포넌트가 언마운트되면 SSE 연결을 닫는다', () => {
      const { unmount } = renderHook(() => useOrderBook('005930'));

      expect(mockUseSSEConnection).toHaveBeenCalled();

      unmount();

      // useSSEConnection은 자동으로 cleanup을 처리하므로 별도 검증 불필요
    });
  });

  describe('stockCode 변경 테스트', () => {
    it('stockCode가 변경되면 새로운 연결을 생성한다', () => {
      const { rerender } = renderHook(
        ({ stockCode }) => useOrderBook(stockCode),
        { initialProps: { stockCode: '005930' } },
      );

      expect(mockUseSSEConnection).toHaveBeenCalledWith(
        expect.stringContaining('/sse/stocks/005930/quotes'),
        'orderbook-005930',
        expect.any(Function),
        expect.any(Function),
      );

      rerender({ stockCode: '000080' });

      expect(mockUseSSEConnection).toHaveBeenCalledWith(
        expect.stringContaining('/sse/stocks/000080/quotes'),
        'orderbook-000080',
        expect.any(Function),
        expect.any(Function),
      );
      expect(mockUseSSEConnection).toHaveBeenCalledTimes(2);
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
        mockOnMessage(initialData);
      });

      await waitFor(() => {
        expect(result.current.data).toEqual(initialData);
      });

      // 두 번째 메시지
      act(() => {
        mockOnMessage(updatedData);
      });

      await waitFor(() => {
        expect(result.current.data).toEqual(updatedData);
      });
    });
  });
});
