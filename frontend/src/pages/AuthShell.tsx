import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles } from 'lucide-react';
import { Logo } from '@/components/ui/Logo';

interface Props {
  title: string;
  subtitle?: string;
  side?: 'left' | 'right';
  children: ReactNode;
}

export function AuthShell({ title, subtitle, side = 'right', children }: Props) {
  const formSide = (
    <div className="flex min-h-screen items-center justify-center px-6 py-12 md:px-16">
      <div className="w-full max-w-md">
        <Link to="/" className="mb-10 inline-flex items-center">
          <Logo size={26} />
        </Link>
        <h1 className="heading-display text-3xl md:text-4xl">{title}</h1>
        {subtitle && <p className="mt-2 text-ink-muted">{subtitle}</p>}
        <div className="mt-8">{children}</div>
      </div>
    </div>
  );

  const editorialSide = (
    <div className="relative hidden overflow-hidden bg-ink lg:block">
      <div className="absolute -left-24 -top-24 h-96 w-96 rounded-full bg-brand/30 blur-3xl" />
      <div className="absolute -right-24 bottom-0 h-96 w-96 rounded-full bg-teal/30 blur-3xl" />
      <div className="relative flex h-full flex-col justify-between p-12 text-white">
        <div className="inline-flex w-fit items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-medium">
          <Sparkles size={14} className="text-brand" /> Free forever
        </div>
        <div>
          <p className="text-xl font-medium leading-relaxed text-white/90 md:text-2xl">
            "I taught design in exchange for Spanish lessons. Three months later I'm conversational — and I've made a friend on another continent."
          </p>
          <div className="mt-6 flex items-center gap-3">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-brand font-semibold">M</span>
            <div className="text-sm">
              <div className="font-semibold">Maya · Designer & Spanish learner</div>
              <div className="text-white/60">Member since 2023</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {side === 'right' ? <>{formSide}{editorialSide}</> : <>{editorialSide}{formSide}</>}
    </div>
  );
}
