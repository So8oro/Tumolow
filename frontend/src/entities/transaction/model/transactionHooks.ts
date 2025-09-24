/**
 * 거래내역 React Query 훅들
 */

import { useQuery, useInfiniteQuery } from '@tanstack/react-query';
import {
  getTransactions,
  getTransactionsByStockCode,
  GetTransactionsParams,
} from './requests';
import { Transaction } from './types';

const TEN_SECONDS_IN_MS = 1000 * 10;

// Query Keys
export const transactionKeys = {
  all: ['transactions'] as const,
  lists: () => [...transactionKeys.all, 'list'] as const,
  list: (params?: GetTransactionsParams) =>
    [...transactionKeys.lists(), params] as const,
  infinite: (params?: GetTransactionsParams) =>
    [...transactionKeys.lists(), 'infinite', params] as const,
  byStockCode: (stockCode: string) =>
    [...transactionKeys.lists(), 'stockCode', stockCode] as const,
};

// 전체 거래내역 조회 훅 (Suspense 모드)
export const useTransactions = (params?: GetTransactionsParams) => {
  const { data } = useQuery({
    queryKey: transactionKeys.list(params),
    queryFn: () => getTransactions(params),
    staleTime: TEN_SECONDS_IN_MS,
    retry: false,
  });

  return { data: data?.Out || [] };
};

// 특정 주식의 거래내역 조회 훅 (Suspense 모드)
export const useTransactionsByStockCode = (stockCode: string) => {
  if (!stockCode) {
    throw new Error('stockCode is required');
  }

  const { data } = useQuery({
    queryKey: transactionKeys.byStockCode(stockCode),
    queryFn: () => getTransactionsByStockCode(stockCode),
    staleTime: TEN_SECONDS_IN_MS,
    retry: false,
  });

  return { data: data?.Out || [] };
};

// 무한 스크롤용 거래내역 조회 훅
export const useInfiniteTransactions = (params?: GetTransactionsParams) => {
  const pageSize = 10; // 한 페이지당 10개 항목

  return useInfiniteQuery({
    queryKey: transactionKeys.infinite(params),
    queryFn: async ({ pageParam = 0 }) => {
      const response = await getTransactions({
        ...params,
        page: pageParam,
        pageSize,
      });
      const data = response?.Out || [];
      const hasNextPage = data.length === pageSize;

      return {
        data,
        nextCursor: hasNextPage ? pageParam + 1 : undefined,
        hasNextPage,
      };
    },
    initialPageParam: 0,
    getNextPageParam: lastPage => lastPage.nextCursor,
    staleTime: TEN_SECONDS_IN_MS,
  });
};
