import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, Bookmark, ChevronLeft, ChevronRight, Sparkles, Star, Users2, Clock3 } from 'lucide-react';
import { Avatar } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/cn';
import { CATEGORIES, type MockClass } from '@/lib/mockClasses';
import { useAllUsers } from '@/lib/queries';
import { userToClasses } from '@/lib/realClasses';

export function Browse() {
  const [params, setParams] = useSearchParams();
  const q = params.get('q') ?? '';
  const cat = params.get('cat') ?? 'All';

  const { data: users = [], isLoading } = useAllUsers();

  /** Flatten the user list to class cards. */
  const allClasses = useMemo<MockClass[]>(
    () => users.flatMap((u) => userToClasses(u)),
    [users],
  );

  const filtered = useMemo(() => {
    let list = allClasses;
    if (cat !== 'All') list = list.filter((c) => c.category === cat);
    if (q) {
      const n = q.toLowerCase();
      list = list.filter(
        (c) =>
          c.title.toLowerCase().includes(n) ||
          c.skill.toLowerCase().includes(n) ||
          c.teacher.toLowerCase().includes(n) ||
          c.category.toLowerCase().includes(n),
      );
    }
    return list;
  }, [allClasses, q, cat]);

  const isFiltered = cat !== 'All' || !!q;

  /** Build the Skillshare-style horizontal rows out of whatever real classes we have. */
  const rows = useMemo(() => {
    if (!allClasses.length) return [];
    const byCat = (catName: string) => allClasses.filter((c) => c.category === catName);
    const sample = (list: MockClass[], n: number) => list.slice(0, n);
    return [
      {
        title: 'Picked for you',
        subtitle: 'Real members teaching real skills right now',
        classes: sample(allClasses, 4),
      },
      ...(byCat('Design').length ? [{
        title: 'Design & illustration',
        subtitle: 'Brand systems, watercolor, layout, and more',
        classes: sample(byCat('Design'), 4),
      }] : []),
      ...(byCat('Languages').length ? [{
        title: 'Languages & connection',
        subtitle: 'Speak with someone who actually lives the language',
        classes: sample(byCat('Languages'), 4),
      }] : []),
      ...(byCat('Music').length ? [{
        title: 'Music',
        subtitle: 'Pick up an instrument, write a song, find a rhythm',
        classes: sample(byCat('Music'), 4),
      }] : []),
      ...(byCat('Programming').length ? [{
        title: 'Programming',
        subtitle: 'Code with someone one step ahead of you',
        classes: sample(byCat('Programming'), 4),
      }] : []),
    ].filter((r) => r.classes.length > 0);
  }, [allClasses]);

  function setCat(next: string) {
    const p = new URLSearchParams(params);
    if (next === 'All') p.delete('cat'); else p.set('cat', next);
    setParams(p, { replace: true });
  }

  const featured = allClasses[0];

  return (
    <div>
      {/* Hero featured class */}
      {!isFiltered && featured && <FeaturedHero c={featured} />}

      {/* Category pill row */}
      <div className={cn('bg-white', !isFiltered && 'border-t border-line')}>
        <div className="container-page py-5">
          <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
            {CATEGORIES.map((c) => (
              <button
                key={c}
                onClick={() => setCat(c)}
                className={cn(
                  'shrink-0 rounded-full border px-4 py-2 text-sm font-semibold transition-colors',
                  cat === c
                    ? 'border-ink bg-ink text-white'
                    : 'border-line bg-white text-ink-muted hover:border-ink hover:text-ink',
                )}
              >
                {c}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-surface-alt">
        <div className="container-page py-10 md:py-14">
          {isLoading && !allClasses.length ? (
            <LoadingGrid />
          ) : isFiltered ? (
            <FilteredGrid classes={filtered} query={q} category={cat} />
          ) : rows.length === 0 ? (
            <EmptyState />
          ) : (
            rows.map((row, idx) => (
              <ClassRow
                key={row.title}
                title={row.title}
                subtitle={row.subtitle}
                classes={row.classes}
                first={idx === 0}
              />
            ))
          )}
        </div>
      </div>
    </div>
  );
}

/* ── Hero featured class banner ─────────────────────────────── */

function FeaturedHero({ c }: { c: MockClass }) {
  const Icon = c.icon;
  return (
    <section className="bg-ink text-white">
      <div className="container-page py-10 md:py-14">
        <div className="grid items-center gap-8 md:grid-cols-[1.1fr_1fr]">
          <div>
            <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-brand/15 px-3 py-1 text-xs font-semibold uppercase tracking-[0.15em] text-brand">
              <Sparkles size={13} /> Staff pick
            </div>
            <h1 className="heading-display text-display-lg text-white">
              {c.title.split(' ').slice(0, -2).join(' ')}{' '}
              <span className="font-serif italic font-normal text-brand">{c.title.split(' ').slice(-2).join(' ')}</span>
            </h1>
            <div className="mt-5 flex items-center gap-3 text-sm text-white/70">
              <Avatar name={c.teacher} size="sm" />
              <span>Taught by <span className="font-semibold text-white">{c.teacher}</span></span>
            </div>
            <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-white/70">
              <Meta icon={Star}    label={`${c.rating.toFixed(1)} rating`} highlight />
              <Meta icon={Users2}  label={`${c.students.toLocaleString()} swappers`} />
              <Meta icon={Clock3}  label={c.duration} />
              <span className="rounded-full bg-white/10 px-2.5 py-1 text-xs font-semibold">{c.level}</span>
            </div>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to={`/class/${c.id}`}>
                <Button variant="secondary" size="lg" rightIcon={<ArrowRight size={18} />}>See the class</Button>
              </Link>
              <Button size="lg" className="bg-white/10 text-white hover:bg-white/20" leftIcon={<Bookmark size={16} />}>Save</Button>
            </div>
          </div>

          <div className="relative">
            <div className={`relative aspect-[16/10] overflow-hidden rounded-2xl bg-gradient-to-br ${c.cover}`}>
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_25%_20%,rgba(255,255,255,0.35),transparent_55%)]" />
              <Icon size={220} strokeWidth={1} className="absolute -bottom-8 -right-6 text-white/70" />
              <div className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-white/90 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-ink shadow-sm">
                {c.category}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Meta({ icon: Icon, label, highlight }: { icon: typeof Star; label: string; highlight?: boolean }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <Icon size={14} className={highlight ? 'fill-amber-400 text-amber-400' : 'text-white/70'} />
      {label}
    </span>
  );
}

/* ── Row + card + states ────────────────────────────────────── */

function ClassRow({ title, subtitle, classes, first }: { title: string; subtitle: string; classes: MockClass[]; first: boolean }) {
  const [el, setEl] = useState<HTMLDivElement | null>(null);
  const scrollBy = (d: number) => el?.scrollBy({ left: d, behavior: 'smooth' });
  return (
    <section className={first ? '' : 'mt-14'}>
      <div className="mb-5 flex items-end justify-between gap-3">
        <div>
          <h2 className="heading-display text-2xl md:text-3xl">{title}</h2>
          <p className="mt-1 text-sm text-ink-muted">{subtitle}</p>
        </div>
        <div className="hidden items-center gap-1 md:flex">
          <RoundBtn onClick={() => scrollBy(-360)} aria-label="Scroll left"><ChevronLeft size={18} /></RoundBtn>
          <RoundBtn onClick={() => scrollBy(360)}  aria-label="Scroll right"><ChevronRight size={18} /></RoundBtn>
        </div>
      </div>
      <div ref={setEl} className="-mx-5 flex snap-x snap-mandatory gap-5 overflow-x-auto px-5 pb-3 scrollbar-none">
        {classes.map((c) => (
          <div key={c.id} className="w-[78%] shrink-0 snap-start sm:w-[330px] lg:w-[300px]">
            <ClassCard c={c} />
          </div>
        ))}
      </div>
    </section>
  );
}

function RoundBtn({ children, ...rest }: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      {...rest}
      className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-line bg-white text-ink-muted transition-colors hover:border-ink hover:text-ink"
    >{children}</button>
  );
}

function FilteredGrid({ classes, query, category }: { classes: MockClass[]; query: string; category: string }) {
  useEffect(() => { window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior }); }, []);
  return (
    <section>
      <div className="mb-6 flex items-end justify-between gap-4">
        <div>
          <h2 className="heading-display text-3xl md:text-4xl">
            {category === 'All' ? 'Search results' : category}
            {query && <span className="font-serif italic font-normal text-brand"> for "{query}"</span>}
          </h2>
          <p className="mt-1 text-sm text-ink-muted">
            {classes.length} {classes.length === 1 ? 'class' : 'classes'}
          </p>
        </div>
      </div>
      {classes.length === 0 ? (
        <div className="rounded-2xl border border-line bg-white p-16 text-center text-ink-muted">
          No classes match. Try a different category or search term.
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {classes.map((c) => <ClassCard key={c.id} c={c} />)}
        </div>
      )}
    </section>
  );
}

function EmptyState() {
  return (
    <div className="rounded-2xl border border-line bg-white p-16 text-center">
      <h3 className="heading-display text-2xl">No classes yet</h3>
      <p className="mt-2 text-ink-muted">No teachers have signed up yet. Be the first.</p>
      <Link to="/register" className="mt-5 inline-block"><Button variant="secondary">Become a teacher</Button></Link>
    </div>
  );
}

function LoadingGrid() {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {Array.from({ length: 8 }).map((_, i) => (
        <div key={i} className="overflow-hidden rounded-2xl border border-line bg-white">
          <div className="aspect-[4/3] animate-pulse bg-surface-alt" />
          <div className="space-y-2 p-4">
            <div className="h-3 w-3/4 animate-pulse rounded bg-surface-alt" />
            <div className="h-3 w-1/2 animate-pulse rounded bg-surface-alt" />
          </div>
        </div>
      ))}
    </div>
  );
}

function ClassCard({ c }: { c: MockClass }) {
  const Icon = c.icon;
  return (
    <Link
      to={`/class/${c.id}`}
      className="group block overflow-hidden rounded-2xl border border-line bg-white shadow-card transition-all hover:-translate-y-0.5 hover:shadow-hover"
    >
      <div className={`relative aspect-[4/3] bg-gradient-to-br ${c.cover}`}>
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_25%_20%,rgba(255,255,255,0.35),transparent_55%)]" />
        {c.badge && (
          <span className={cn(
            'absolute left-3 top-3 rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide shadow-sm',
            c.badge === 'Staff pick' && 'bg-ink text-white',
            c.badge === 'Trending'   && 'bg-brand text-white',
            c.badge === 'New'        && 'bg-white text-ink',
          )}>{c.badge}</span>
        )}
        <button
          onClick={(e) => { e.preventDefault(); }}
          className="absolute right-3 top-3 inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-ink shadow-sm transition-transform hover:scale-105"
          aria-label="Save"
        ><Bookmark size={14} /></button>
        <Icon size={88} strokeWidth={1.25} className="absolute -bottom-3 -right-3 text-white/70" />
        <span className="absolute bottom-3 left-3 rounded-full bg-white/90 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-ink shadow-sm">
          {c.category}
        </span>
      </div>
      <div className="p-4">
        <h4 className="line-clamp-2 text-[15px] font-semibold leading-snug">{c.title}</h4>
        <div className="mt-3 flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2">
            <Avatar name={c.teacher} size="sm" />
            <span className="truncate text-xs text-ink-muted">{c.teacher}</span>
          </div>
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-ink">
            <Star size={11} className="fill-amber-400 text-amber-400" /> {c.rating.toFixed(1)}
          </span>
        </div>
        <div className="mt-2 flex items-center justify-between text-[11px] text-ink-muted">
          <span>{c.students.toLocaleString()} swappers</span>
          <span>{c.duration} · {c.level}</span>
        </div>
      </div>
    </Link>
  );
}
