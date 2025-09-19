import React from 'react';

export interface TableCell {
  key: string;
  content: React.ReactNode;
  width: string;
  align?: 'left' | 'center' | 'right';
  className?: string;
}

interface TableRowProps {
  cells: TableCell[];
  className?: string;
  onClick?: () => void;
}

/**
 * 재사용 가능한 테이블 행 컴포넌트
 */
const TableRow: React.FC<TableRowProps> = ({
  cells,
  className = '',
  onClick,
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
    <div
      className={`mb-1 flex items-center py-1 text-sm transition-colors hover:bg-gray-50 ${className}`}
      onClick={onClick}
    >
      {cells.map(cell => (
        <div
          key={cell.key}
          className={`${cell.width} ${getAlignClass(cell.align)} ${cell.className || ''}`}
        >
          {cell.content}
        </div>
      ))}
    </div>
  );
};

export default TableRow;
