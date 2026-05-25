import { cn } from '@/lib/cn';

interface Props {
  name: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const sizeMap = {
  sm: 'h-8 w-8 text-xs',
  md: 'h-10 w-10 text-sm',
  lg: 'h-14 w-14 text-base',
  xl: 'h-24 w-24 text-2xl',
};

function initials(name: string) {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');
}

function colorFor(name: string) {
  const palette = ['#FF5A1F', '#0E5A5A', '#1F9D55', '#5B5BD6', '#D14343', '#B45309'];
  let h = 0;
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) >>> 0;
  return palette[h % palette.length];
}

export function Avatar({ name, size = 'md', className }: Props) {
  return (
    <span
      aria-hidden
      className={cn(
        'inline-flex items-center justify-center rounded-full font-semibold text-white ring-2 ring-white',
        sizeMap[size],
        className,
      )}
      style={{ background: colorFor(name) }}
    >
      {initials(name) || '?'}
    </span>
  );
}
