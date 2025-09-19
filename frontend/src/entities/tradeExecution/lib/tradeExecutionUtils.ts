import { TradeExecution } from '../model/types';
import { TableColumn, TableCell } from '@/shared/ui/Table';
import {
  formatPrice,
  formatQuantity,
  formatTime,
  calculatePriceChange,
  getPriceChangeColorClass,
  getPriceChangeRateColorClass,
} from '@/shared/lib/formatUtils';

/**
 * 체결 정보 테이블 컬럼 정의
 */
export const TRADE_EXECUTION_COLUMNS: TableColumn[] = [
  {
    key: 'price',
    label: '체결가',
    width: 'w-[40%]',
    align: 'center',
  },
  {
    key: 'quantity',
    label: '체결량',
    width: 'w-[20%]',
    align: 'center',
  },
  {
    key: 'changeRate',
    label: '등락률',
    width: 'w-[20%]',
    align: 'right',
  },
  {
    key: 'time',
    label: '시간',
    width: 'w-[20%]',
    align: 'right',
  },
];

/**
 * 체결 정보를 테이블 셀로 변환
 * @param execution 체결 정보
 * @param basePrice 기준 가격
 * @returns 테이블 셀 배열
 */
export const convertExecutionToTableCells = (
  execution: TradeExecution,
  basePrice: number = 80000,
): TableCell[] => {
  const { change, rate } = calculatePriceChange(execution.execPrice, basePrice);
  const isPositive = change > 0;

  return [
    {
      key: 'price',
      content: `${formatPrice(execution.execPrice)}원`,
      width: 'w-[40%]',
      align: 'center',
      className: `font-medium ${getPriceChangeColorClass(change)}`,
    },
    {
      key: 'quantity',
      content: formatQuantity(execution.execQty),
      width: 'w-[20%]',
      align: 'center',
      className: 'text-gray-700',
    },
    {
      key: 'changeRate',
      content: `${isPositive ? '+' : ''}${rate.toFixed(2)}%`,
      width: 'w-[20%]',
      align: 'right',
      className: `text-xs ${getPriceChangeRateColorClass(change)}`,
    },
    {
      key: 'time',
      content: formatTime(execution.execTime),
      width: 'w-[20%]',
      align: 'right',
      className: 'pr-1 text-xs text-gray-500',
    },
  ];
};

/**
 * 체결 정보 배열을 테이블 데이터로 변환
 * @param executions 체결 정보 배열
 * @param basePrice 기준 가격
 * @returns 테이블 셀 배열의 배열
 */
export const convertExecutionsToTableData = (
  executions: TradeExecution[],
  basePrice: number = 80000,
): TableCell[][] => {
  return executions.map(execution =>
    convertExecutionToTableCells(execution, basePrice),
  );
};
