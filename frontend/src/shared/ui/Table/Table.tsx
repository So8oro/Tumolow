import React from 'react';
import TableHeader, { TableColumn } from './TableHeader';
import TableRow, { TableCell } from './TableRow';

interface TableProps {
  columns: TableColumn[];
  data: TableCell[][];
  className?: string;
  headerClassName?: string;
  rowClassName?: string;
  onRowClick?: (rowIndex: number) => void;
  emptyMessage?: string;
  loadingMessage?: string;
  isLoading?: boolean;
}

/**
 * 재사용 가능한 테이블 컴포넌트
 */
const Table: React.FC<TableProps> = ({
  columns,
  data,
  className = '',
  headerClassName = '',
  rowClassName = '',
  onRowClick,
  emptyMessage = '데이터가 없습니다.',
  loadingMessage = '데이터를 불러오는 중...',
  isLoading = false,
}) => {
  if (isLoading) {
    return (
      <div
        className={`flex h-full min-h-0 items-center justify-center bg-gray-50 ${className}`}
      >
        <div className="text-sm text-gray-500">{loadingMessage}</div>
      </div>
    );
  }

  if (!data || data.length === 0) {
    return (
      <div
        className={`flex h-full min-h-0 items-center justify-center ${className}`}
      >
        <div className="text-sm text-gray-500">{emptyMessage}</div>
      </div>
    );
  }

  return (
    <div className={`flex h-full min-h-0 flex-col ${className}`}>
      <TableHeader columns={columns} className={headerClassName} />
      <div className="min-h-0 flex-1 border-t border-gray-100">
        <div className="mx-auto h-full max-w-[520px] overflow-y-auto px-2 py-1">
          <div className="h-1" />
          <div className="divide-y divide-gray-100">
            {data.map((row, index) => (
              <div
                key={index}
                className={index === data.length - 1 ? 'mb-0' : ''}
              >
                <TableRow
                  cells={row}
                  className={rowClassName}
                  onClick={() => onRowClick?.(index)}
                />
              </div>
            ))}
          </div>
          <div className="h-8" />
        </div>
      </div>
    </div>
  );
};

export default Table;
