import { cn } from '@/lib/cn';

interface Props {
  className?: string;
  /** size in pixels for the wordmark; controls the entire visual scale */
  size?: number;
  /** light = on dark bg (white text), dark = on light bg (ink text) */
  variant?: 'dark' | 'light';
}

/**
 * SkillSwap wordmark. Mixes a heavy geometric "Skill" with an italic
 * editorial-serif "swap" + a brand-blue dot — meant to be the entire
 * logo (no separate icon).
 */
export function Logo({ className, size = 22, variant = 'dark' }: Props) {
  const ink = variant === 'light' ? 'text-white' : 'text-ink';
  return (
    <span
      className={cn('inline-flex items-baseline gap-[2px] leading-none tracking-tight', ink, className)}
      style={{ fontSize: size }}
      aria-label="SkillSwap"
    >
      <span className="font-display font-extrabold">Skill</span>
      <span className="font-serif italic font-normal" style={{ fontSize: size * 1.12, lineHeight: 1 }}>
        swap
      </span>
      <span
        className="inline-block rounded-full bg-brand align-baseline"
        style={{ width: size * 0.18, height: size * 0.18, marginLeft: 2, marginBottom: size * 0.04 }}
        aria-hidden
      />
    </span>
  );
}
