import type { HTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

interface Props extends HTMLAttributes<HTMLSpanElement> {
  variant?: 'teach' | 'learn' | 'neutral';
}

export function SkillTag({ variant = 'neutral', className, children, ...rest }: Props) {
  const styles =
    variant === 'teach'
      ? 'bg-teal-soft text-teal'
      : variant === 'learn'
        ? 'bg-brand-soft text-brand'
        : 'bg-surface-alt text-ink';
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-3 py-1 text-xs font-medium',
        styles,
        className,
      )}
      {...rest}
    >
      {children}
    </span>
  );
}
