import { Plus, Minus } from 'lucide-react';

export default function Sign({ type }: { type: 'minus' | 'plus' }) {
  return type === 'minus' ? (
    <Minus aria-label="마이너스" className="h-2 w-2" aria-hidden />
  ) : (
    <Plus aria-label="플러스" className="h-2 w-2" aria-hidden />
  );
}
