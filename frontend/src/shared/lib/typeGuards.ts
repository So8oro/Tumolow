/**
 * 타입 가드 함수들
 */

import { HoldingItem, HoldingsResponse, CashBalanceResponse } from '@/entities/asset/model/types';

/**
 * HoldingItem 타입 가드
 */
export const isHoldingItem = (item: unknown): item is HoldingItem => {
  return (
    typeof item === 'object' &&
    item !== null &&
    'stockCode' in item &&
    'price' in item &&
    'avgPrice' in item &&
    'qty' in item &&
    'changePercent' in item &&
    typeof (item as any).stockCode === 'string' &&
    typeof (item as any).price === 'number' &&
    typeof (item as any).avgPrice === 'number' &&
    typeof (item as any).qty === 'number' &&
    typeof (item as any).changePercent === 'number'
  );
};

/**
 * HoldingsResponse 타입 가드
 */
export const isHoldingsResponse = (response: unknown): response is HoldingsResponse => {
  return (
    typeof response === 'object' &&
    response !== null &&
    'Out' in response &&
    Array.isArray((response as any).Out)
  );
};

/**
 * CashBalanceResponse 타입 가드
 */
export const isCashBalanceResponse = (response: unknown): response is CashBalanceResponse => {
  return (
    typeof response === 'object' &&
    response !== null &&
    'cashBalance' in response &&
    typeof (response as any).cashBalance === 'number'
  );
};

/**
 * 배열이 비어있지 않은지 확인
 */
export const isNonEmptyArray = <T>(arr: T[] | undefined | null): arr is T[] => {
  return Array.isArray(arr) && arr.length > 0;
};

/**
 * 숫자가 유효한지 확인
 */
export const isValidNumber = (value: unknown): value is number => {
  return typeof value === 'number' && !isNaN(value) && isFinite(value);
};
