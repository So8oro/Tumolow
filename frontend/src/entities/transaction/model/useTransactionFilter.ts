/**
 * 거래내역 필터링을 위한 커스텀 훅
 */

import { useState, useMemo, useCallback, useEffect } from 'react';
import { Transaction, FilterType } from './types';

interface UseTransactionFilterOptions {
  initialMonth?: string;
  initialFilter?: FilterType;
}

interface UseTransactionFilterReturn {
  filteredData: Transaction[];
  activeFilter: FilterType;
  selectedMonth: string;
  setActiveFilter: (filter: FilterType) => void;
  setSelectedMonth: (month: string) => void;
  filterStats: {
    all: number;
    buy: number;
    sell: number;
  };
  monthOptions: Array<{ value: string; label: string }>;
}

/**
 * 타임스탬프에서 'YYYY년 M월' 형식의 문자열을 반환합니다.
 */
const getMonthFromTimestamp = (timestamp: number): string => {
  const date = new Date(timestamp);
  const year = date.getFullYear();
  const month = date.getMonth() + 1;
  return `${year}년 ${month}월`;
};

/**
 * 거래내역에서 실제 거래가 발생한 월들을 추출하여 월별 옵션 생성
 */
const generateMonthOptionsFromTransactions = (transactions: Transaction[]) => {
  const monthSet = new Set<string>();
  
  transactions.forEach(transaction => {
    const month = getMonthFromTimestamp(transaction.orderTime);
    monthSet.add(month);
  });
  
  // 월을 최신순으로 정렬
  return Array.from(monthSet)
    .sort((a, b) => {
      const [yearA, monthA] = a.split('년 ').map(s => parseInt(s.replace('월', '')));
      const [yearB, monthB] = b.split('년 ').map(s => parseInt(s.replace('월', '')));
      
      if (yearA !== yearB) return yearB - yearA;
      return monthB - monthA;
    })
    .map(month => ({ value: month, label: month }));
};

/**
 * 거래내역 필터링을 위한 커스텀 훅
 * @param transactions - 필터링할 거래내역 배열
 * @param options - 초기 필터링 옵션
 * @returns 필터링된 데이터, 필터 상태 및 설정 함수, 통계, 월별 옵션
 */
export const useTransactionFilter = (
  transactions: Transaction[],
  options?: UseTransactionFilterOptions
): UseTransactionFilterReturn => {
  const [activeFilter, setActiveFilter] = useState<FilterType>(options?.initialFilter || 'ALL');
  const [selectedMonth, setSelectedMonth] = useState(options?.initialMonth || '');

  // 거래내역 데이터를 바탕으로 동적 월별 옵션 생성
  const monthOptions = useMemo(() => {
    return generateMonthOptionsFromTransactions(transactions);
  }, [transactions]);

  // 기본 선택 월 설정 (가장 최근 월)
  useEffect(() => {
    if (!selectedMonth && monthOptions.length > 0) {
      setSelectedMonth(monthOptions[0].value);
    }
  }, [selectedMonth, monthOptions]);

  const filteredData = useMemo(() => {
    return transactions.filter((transaction) => {
      // 1. 월별 필터링
      const transactionMonth = getMonthFromTimestamp(transaction.orderTime);
      if (selectedMonth && transactionMonth !== selectedMonth) {
        return false;
      }

      // 2. 매수/매도 필터링
      if (activeFilter === 'ALL') {
        return true;
      }
      return transaction.side === activeFilter;
    });
  }, [transactions, activeFilter, selectedMonth]);

  const filterStats = useMemo(() => {
    const all = transactions.length;
    const buy = transactions.filter(t => t.side === 'BUY').length;
    const sell = transactions.filter(t => t.side === 'SELL').length;
    return { all, buy, sell };
  }, [transactions]);

  return {
    filteredData,
    activeFilter,
    selectedMonth,
    setActiveFilter,
    setSelectedMonth,
    filterStats,
    monthOptions,
  };
};
