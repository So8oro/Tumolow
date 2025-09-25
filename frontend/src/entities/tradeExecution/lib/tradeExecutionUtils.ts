import { TradeExecution } from '@/entities/tradeExecution/model/types';
import {
  formatPrice,
  formatQuantity,
  formatTime,
  calculatePriceChange,
  getPriceChangeColorClass,
  getPriceChangeRateColorClass,
} from '@/shared/lib/formatUtils';

export interface TableColumn {
  key: string;
  label: string;
  width?: string;
  align?: 'left' | 'center' | 'right';
}

export interface TableCell {
  key: string;
  content: React.ReactNode;
  width?: string;
  align?: 'left' | 'center' | 'right';
  className?: string;
}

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

export const convertExecutionsToTableData = (
  executions: TradeExecution[],
  basePrice: number = 80000,
): TableCell[][] => {
  return executions.map(execution =>
    convertExecutionToTableCells(execution, basePrice),
  );
};

export const formatExecutionData = (
  execution: TradeExecution,
  basePrice: number = 80000,
) => {
  const { change, rate } = calculatePriceChange(execution.execPrice, basePrice);
  const isPositive = change > 0;

  return {
    price: `${formatPrice(execution.execPrice)}원`,
    quantity: formatQuantity(execution.execQty),
    changeRate: `${isPositive ? '+' : ''}${rate.toFixed(2)}%`,
    time: formatTime(execution.execTime),
    priceClassName: `font-medium ${getPriceChangeColorClass(change)}`,
    changeRateClassName: `text-xs ${getPriceChangeRateColorClass(change)}`,
    isPositive,
    change,
    rate,
  };
};
