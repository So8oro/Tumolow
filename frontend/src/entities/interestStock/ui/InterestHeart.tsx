import { Heart } from 'lucide-react';
import clsx from 'clsx';

interface InterestHeartProps {
  className?: string;
  isInterestStock: boolean;
  onClick: () => void;
}

function InterestHeart({
  className,
  isInterestStock,
  onClick,
}: InterestHeartProps) {
  return (
    <button
      aria-pressed={isInterestStock}
      className={clsx('flex items-center justify-center gap-2', className)}
      onClick={onClick}
    >
      <Heart
        aria-label={`관심 ${isInterestStock ? '취소' : '추가'}`}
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
