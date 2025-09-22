import { X } from 'lucide-react';
import clsx from 'clsx';

interface RemoveRecentStockButtonProps {
  className?: string;
  onClick: () => void;
  stockName: string;
}

function RemoveRecentStockButton({
  className,
  stockName,
  onClick,
}: RemoveRecentStockButtonProps) {
  return (
    <button
      className={clsx('flex items-center justify-center gap-2', className)}
      onClick={onClick}
    >
      <X
        aria-label={`최근 본 주식 제거 ${stockName}`}
        stroke="gray"
        className={clsx(
          'transition-all duration-200',
          'hover:scale-120 active:scale-80',
        )}
      />
    </button>
  );
}

export default RemoveRecentStockButton;
