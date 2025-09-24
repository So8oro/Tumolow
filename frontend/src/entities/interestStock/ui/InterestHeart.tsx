import { Heart } from 'lucide-react';
import clsx from 'clsx';

interface InterestHeartProps {
  className?: string;
  stockName: string;
  isInterestStock: boolean;
  onClick: () => void;
}

function InterestHeart({
  className,
  stockName,
  isInterestStock,
  onClick,
}: InterestHeartProps) {
  const handleClick = (event: React.MouseEvent) => {
    event.stopPropagation();
    onClick();
  };

  return (
    <button
      aria-pressed={isInterestStock}
      className={clsx('flex items-center justify-center gap-2', className)}
      onClick={handleClick}
    >
      <Heart
        aria-label={`${stockName} 관심 ${isInterestStock ? '취소' : '추가'}`}
        fill={isInterestStock ? 'red' : 'none'}
        stroke={isInterestStock ? 'red' : 'gray'}
        className={clsx(
          'transition-all duration-200 hover:scale-120 active:scale-80',
        )}
      />
    </button>
  );
}

export default InterestHeart;
