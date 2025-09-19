import React from 'react';

export interface TableColumn {
  key: string;
  label: string;
  width: string;
  align?: 'left' | 'center' | 'right';
}

interface TableHeaderProps {
  columns: TableColumn[];
  className?: string;
}

/**
 * 재사용 가능한 테이블 헤더 컴포넌트
 */
const TableHeader: React.FC<TableHeaderProps> = ({
  columns,
  className = '',
}) => {
  const getAlignClass = (align?: 'left' | 'center' | 'right') => {
    switch (align) {
      case 'left':
        return 'text-left';
      case 'right':
        return 'text-right';
      case 'center':
      default:
        return 'text-center';
    }
  };

  return (
    <div className={`border-b border-gray-100 bg-gray-50 ${className}`}>
      <div className="flex items-center py-1.5 pr-3 text-xs font-medium text-gray-600">
        {columns.map(column => (
          <div
            key={column.key}
            className={`${column.width} ${getAlignClass(column.align)}`}
          >
            {column.label}
          </div>
        ))}
      </div>
    </div>
  );
};

export default TableHeader;
