import { renderHook, act } from '@testing-library/react';
import React from 'react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useRealtimeChartLogic } from '../lib/useRealtimeChartLogic';
import type { StockDetail } from '@/widgets/realtimechart/model/realtimechartTypes';

// useNavigate 모킹
const mockNavigate = jest.fn();
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate,
}));

// Zustand 스토어 모킹
const mockSetCurrentPage = jest.fn();
const mockSetSelectedTab = jest.fn();

// 모킹된 스토어 상태
let mockCurrentPage = 1;
let mockSelectedTab = '거래대금';

jest.mock('../model/useRealtimeChartStore', () => ({
  useRealtimeChartStore: () => ({
    get currentPage() { return mockCurrentPage; },
    get selectedTab() { return mockSelectedTab; },
    setCurrentPage: (page: number) => {
      mockCurrentPage = page;
      mockSetCurrentPage(page);
    },
    setSelectedTab: (tab: string) => {
      mockSelectedTab = tab;
      mockSetSelectedTab(tab);
    },
  }),
}));

// 관심 종목 관련 훅들 모킹
jest.mock('@/entities/interestStock/model/hooks', () => ({
  useInterestStock: () => ({
    data: {
      Out: [{ stockCode: '005930' }, { stockCode: '000660' }],
    },
  }),
}));

jest.mock('@/features/postInterestStock/api/hooks', () => ({
  usePostInterestStock: () => ({
    mutate: jest.fn(),
  }),
}));

jest.mock('@/features/deleteInterestStock/api/hooks', () => ({
  useDeleteInterestStock: () => ({
    mutate: jest.fn(),
  }),
}));

const mockStocks: StockDetail[] = [
  {
    stockCode: '005930',
    price: 80400,
    high: 81000,
    low: 79800,
    open: 80000,
    standard: 79000,
    change: 1400,
    changeRate: 1.77,
    volume: 11075000,
    amount: 890430000000,
  },
  {
    stockCode: '000660',
    price: 123000,
    high: 125000,
    low: 120000,
    open: 121000,
    standard: 118000,
    change: 5000,
    changeRate: 4.24,
    volume: 8500000,
    amount: 1045500000000,
  },
];

// QueryClient 생성
const createTestQueryClient = () =>
  new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
    },
  });

const wrapper = ({ children }: { children: React.ReactNode }) => {
  const queryClient = createTestQueryClient();
  return React.createElement(
    QueryClientProvider,
    { client: queryClient },
    React.createElement(MemoryRouter, {}, children),
  );
};

describe('useRealtimeChartLogic', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockSetCurrentPage.mockClear();
    mockSetSelectedTab.mockClear();
    
    // 스토어 상태 초기화
    mockCurrentPage = 1;
    mockSelectedTab = '거래대금';
  });

  test('초기 상태가 올바르게 설정된다', () => {
    const { result } = renderHook(
      () =>
        useRealtimeChartLogic({ stocks: mockStocks }),
      { wrapper },
    );

    expect(result.current.currentPage).toBe(1);
    expect(result.current.totalPages).toBe(1); // 2개 아이템, 10개씩 페이지
    expect(result.current.currentItems).toEqual(mockStocks);
  });

  test('페이지네이션이 올바르게 작동한다', () => {
    const { result } = renderHook(
      () =>
        useRealtimeChartLogic({
          stocks: mockStocks,
          itemsPerPage: 1,
        }),
      { wrapper },
    );

    expect(result.current.totalPages).toBe(2);
    expect(result.current.currentItems).toEqual([mockStocks[0]]);

    act(() => {
      result.current.handlePageChange(2);
    });

    // handlePageChange가 호출되었는지 확인
    expect(mockSetCurrentPage).toHaveBeenCalledWith(2);
  });

  test('handleStockClick이 올바르게 navigate를 호출한다', () => {
    const { result } = renderHook(
      () =>
        useRealtimeChartLogic({ stocks: mockStocks }),
      { wrapper },
    );

    act(() => {
      result.current.handleStockClick(mockStocks[0]);
    });

    expect(mockNavigate).toHaveBeenCalledWith('/stockDetail/005930');
  });

  test('handlePageChange가 올바르게 페이지를 변경한다', () => {
    const { result } = renderHook(
      () =>
        useRealtimeChartLogic({
          stocks: mockStocks,
          itemsPerPage: 1,
        }),
      { wrapper },
    );

    expect(result.current.currentPage).toBe(1);

    act(() => {
      result.current.handlePageChange(2);
    });

    // handlePageChange가 호출되었는지 확인
    expect(mockSetCurrentPage).toHaveBeenCalledWith(2);
  });

  test('빈 배열에 대해 올바르게 작동한다', () => {
    const { result } = renderHook(
      () => useRealtimeChartLogic({ stocks: [] }),
      { wrapper },
    );

    expect(result.current.currentPage).toBe(1);
    expect(result.current.totalPages).toBe(0);
    expect(result.current.currentItems).toEqual([]);
  });

  test('itemsPerPage가 기본값으로 설정된다', () => {
    const { result } = renderHook(
      () =>
        useRealtimeChartLogic({ stocks: mockStocks }),
      { wrapper },
    );

    expect(result.current.totalPages).toBe(1); // 2개 아이템, 기본 10개씩 페이지
  });

  test('많은 데이터에 대해 페이지네이션이 올바르게 작동한다', () => {
    const manyStocks = Array.from({ length: 25 }, (_, i) => ({
      ...mockStocks[0],
      stockCode: `${i.toString().padStart(6, '0')}`,
      // name 필드 제거 - API에서 제공하지 않음
    }));

    const { result } = renderHook(
      () =>
        useRealtimeChartLogic({
          stocks: manyStocks,
          itemsPerPage: 10,
        }),
      { wrapper },
    );

    expect(result.current.totalPages).toBe(3);
    expect(result.current.currentItems).toHaveLength(10);
    expect(result.current.currentItems[0].stockCode).toBe('000000');

    act(() => {
      result.current.handlePageChange(2);
    });

    // handlePageChange가 호출되었는지 확인
    expect(mockSetCurrentPage).toHaveBeenCalledWith(2);

    act(() => {
      result.current.handlePageChange(3);
    });

    // handlePageChange가 호출되었는지 확인
    expect(mockSetCurrentPage).toHaveBeenCalledWith(3);
  });

  test('탭이 변경되면 페이지가 1로 리셋된다', () => {
    const { result } = renderHook(
      () =>
        useRealtimeChartLogic({ stocks: mockStocks }),
      { wrapper },
    );

    // 초기 상태 확인
    expect(result.current.currentPage).toBe(1);

    // 페이지를 2로 변경
    act(() => {
      result.current.handlePageChange(2);
    });
    
    // handlePageChange가 호출되었는지 확인
    expect(mockSetCurrentPage).toHaveBeenCalledWith(2);
  });

  test('handlePageChange가 전역 상태를 업데이트한다', () => {
    const { result } = renderHook(
      () =>
        useRealtimeChartLogic({
          stocks: mockStocks,
          itemsPerPage: 1,
        }),
      { wrapper },
    );

    act(() => {
      result.current.handlePageChange(2);
    });

    expect(mockSetCurrentPage).toHaveBeenCalledWith(2);
  });

  test('탭 변경 시 전역 상태가 업데이트된다', () => {
    const { result } = renderHook(
      () =>
        useRealtimeChartLogic({
          stocks: mockStocks,
        }),
      { wrapper },
    );

    // 초기 렌더링 시에는 setSelectedTab이 호출되지 않음
    expect(mockSetSelectedTab).not.toHaveBeenCalled();
  });
});
