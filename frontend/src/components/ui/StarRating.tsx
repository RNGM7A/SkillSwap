import { Star } from 'lucide-react';
import { cn } from '@/lib/cn';

interface Props {
  value: number;
  outOf?: number;
  size?: number;
  showNumber?: boolean;
  className?: string;
  onChange?: (n: number) => void;
}

export function StarRating({ value, outOf = 5, size = 16, showNumber, className, onChange }: Props) {
  const interactive = !!onChange;
  return (
    <span className={cn('inline-flex items-center gap-1', className)}>
      <span className="inline-flex">
        {Array.from({ length: outOf }).map((_, i) => {
          const filled = i < Math.round(value);
          const star = (
            <Star
              size={size}
              className={cn(filled ? 'fill-amber-400 text-amber-400' : 'text-ink-faint')}
              strokeWidth={1.75}
            />
          );
          return interactive ? (
            <button
              key={i}
              type="button"
              onClick={() => onChange(i + 1)}
              className="p-0.5 transition-transform hover:scale-110"
              aria-label={`Rate ${i + 1}`}
            >
              {star}
            </button>
          ) : (
            <span key={i}>{star}</span>
          );
        })}
      </span>
      {showNumber && <span className="text-sm font-medium text-ink-muted">{value.toFixed(1)}</span>}
    </span>
  );
}
