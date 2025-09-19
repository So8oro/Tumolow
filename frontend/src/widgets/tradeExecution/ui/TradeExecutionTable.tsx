import React from 'react';
import { TradeExecution as TradeExecutionType } from '@/entities/tradeExecution/model/types';
import {
  TRADE_EXECUTION_COLUMNS,
  convertExecutionsToTableData,
} from '@/entities/tradeExecution/lib/tradeExecutionUtils';

interface TradeExecutionTableProps {
  executions: TradeExecutionType[];
  isLoading?: boolean;
  basePrice?: number;
  className?: string;
}

const TradeExecutionTable: React.FC<TradeExecutionTableProps> = ({
  executions,
  isLoading = false,
  basePrice = 80000,
  className = '',
}) => {
  const tableData = convertExecutionsToTableData(executions, basePrice);

  if (isLoading) {
    return (
      <div
        className={`flex h-32 items-center justify-center text-gray-500 ${className}`}
      >
        <div className="text-sm">체결 정보를 불러오는 중...</div>
      </div>
    );
  }

  if (!executions || executions.length === 0) {
    return (
      <div
        className={`flex h-32 items-center justify-center text-gray-500 ${className}`}
      >
        <div className="text-sm">체결 정보가 없습니다.</div>
      </div>
    );
  }

  return (
    <div className={`flex flex-col h-full ${className}`}>
      <div className="flex-shrink-0">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              {TRADE_EXECUTION_COLUMNS.map(column => (
                <th
                  key={column.key}
                  className={`px-3 py-2 text-xs font-medium text-gray-600 ${
                    column.width || ''
                  } ${
                    column.align === 'center'
                      ? 'text-center'
                      : column.align === 'right'
                        ? 'text-right'
                        : 'text-left'
                  }`}
                >
                  {column.label}
                </th>
              ))}
            </tr>
          </thead>
        </table>
      </div>
      
      <div className="flex-1 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100 hover:scrollbar-thumb-gray-400">
        <table className="w-full">
          <tbody className="divide-y divide-gray-100">
            {tableData.map((row, rowIndex) => (
              <tr key={rowIndex} className="hover:bg-gray-50 transition-colors">
                {row.map(cell => (
                  <td
                    key={cell.key}
                    className={`px-3 py-2 text-sm ${cell.width || ''} ${
                      cell.align === 'center'
                        ? 'text-center'
                        : cell.align === 'right'
                          ? 'text-right'
                          : 'text-left'
                    } ${cell.className || ''}`}
                  >
                    {cell.content}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default TradeExecutionTable;
