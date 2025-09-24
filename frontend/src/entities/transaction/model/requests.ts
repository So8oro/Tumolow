/**
 * 거래내역 API 요청 함수들
 */

import { api } from '@/shared/api/api';
import { handleFetchError } from '@/shared';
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
  try {
    const response = await api.get('/api/orders', { params });
    return response.data as TransactionResponse;
  } catch (error) {
    handleFetchError(error, '거래내역을 불러올 수 없습니다');
    return null;
  }
};

/**
 * 특정 주식의 거래내역 조회
 */
export const getTransactionsByStockCode = async (stockCode: string) => {
  try {
    const response = await api.get(`/api/orders?stockCode=${stockCode}`);
    return response.data as TransactionResponse;
  } catch (error) {
    handleFetchError(error, '해당 종목의 거래내역을 불러올 수 없습니다');
    return null;
  }
};
