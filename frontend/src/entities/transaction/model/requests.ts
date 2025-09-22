/**
 * 거래내역 API 요청 함수들
 */

import { api } from '@/shared/api/api';
import { Transaction, TransactionResponse } from './types';

export interface GetTransactionsParams {
  stockCode?: string;
  page?: number;
  pageSize?: number;
}

/**
 * 전체 거래내역 조회
 */
export const getTransactions = async (params?: GetTransactionsParams) => {
  const response = await api.get('/api/orders', { params });
  return response.data as TransactionResponse;
};

/**
 * 특정 주식의 거래내역 조회
 */
export const getTransactionsByStockCode = async (stockCode: string) => {
  const response = await api.get(`/api/orders?stockCode=${stockCode}`);
  return response.data as TransactionResponse;
};
