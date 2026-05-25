import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowRight, Bookmark, Check, ChevronLeft, ChevronRight, Clock3, MessageSquare,
  Repeat2, Share2, Sparkles, Star, Users2,
} from 'lucide-react';
import { Avatar } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import { StarRating } from '@/components/ui/StarRating';
import { Modal } from '@/components/ui/Modal';
import { Textarea } from '@/components/ui/Input';
import { SkillTag } from '@/components/ui/SkillTag';
import { cn } from '@/lib/cn';
import { useAllUsers, useMe, useSendMatch, useUser } from '@/lib/queries';
import {
  classIdFor, parseClassId, userToClasses, styleFor,
} from '@/lib/realClasses';
import { auth } from '@/lib/auth';
import { bioFor, outlineFor, mockReviewsFor, type MockClass } from '@/lib/mockClasses';

export function ClassDetail() {
  const { id } = useParams<{ id: string }>();
  const parsed = id ? parseClassId(id) : null;
  const { data: me } = useMe();
  const { data: targetUser } = useUser(parsed?.userId);
  const { data: allUsers = [] } = useAllUsers();

  const cls = useMemo<MockClass | null>(() => {
    if (!parsed || !targetUser) return null;
    const skill = targetUser.skillsToTeach.find((s) => classIdFor(targetUser._id, s) === id);
    if (!skill) return null;
    return userToClasses(targetUser).find((c) => c.skill === skill) || null;
  }, [parsed, targetUser, id]);

  const [swapOpen, setSwapOpen] = useState(false);

  if (!id || (parsed && targetUser && !cls)) {
    return (
      <div className="container-page py-32 text-center">
        <h1 className="heading-display text-display-lg">Class not found</h1>
        <p className="mt-3 text-ink-muted">It might have been removed or the link is wrong.</p>
        <Link to="/browse" className="mt-6 inline-block">
          <Button variant="secondary" size="lg" leftIcon={<ChevronLeft size={16} />}>Back to browse</Button>
        </Link>
      </div>
    );
  }

  if (!cls || !targetUser) {
    return (
      <div className="container-page py-32 text-center text-ink-muted">Loading…</div>
    );
  }

  const isOwn = me?._id === targetUser._id;

  return (
    <article className="pb-28 md:pb-0">
      <Hero cls={cls} onRequest={() => setSwapOpen(true)} disabled={isOwn} disabledLabel={isOwn ? "That's your class" : undefined} />
      <SwapCallout cls={cls} />
      <Outline cls={cls} />
      <AboutTeacher cls={cls} />
      <ReviewsSection cls={cls} />
      <RelatedRow cls={cls} allUsers={allUsers} />
      <StickyBottomBar cls={cls} onRequest={() => setSwapOpen(true)} />
      <SwapModal open={swapOpen} onClose={() => setSwapOpen(false)} target={targetUser} preselectedSkill={cls.skill} />
    </article>
  );
}

/* ── Hero ──────────────────────────────────────────────────── */
function Hero({ cls, onRequest, disabled, disabledLabel }: { cls: MockClass; onRequest: () => void; disabled?: boolean; disabledLabel?: string }) {
  const Icon = cls.icon;
  const navigate = useNavigate();
  function handleRequest() {
    if (disabled) return;
    if (!auth.isAuthed()) { navigate('/login'); return; }
    onRequest();
  }
  return (
    <section className="relative overflow-hidden bg-ink text-white">
      <div className="pointer-events-none absolute -right-24 top-10 h-96 w-96 rounded-full bg-brand/20 blur-[120px]" />
      <div className="container-page relative py-10 md:py-16">
        <div className="mb-6 text-xs font-semibold uppercase tracking-[0.16em] text-white/50">
          <Link to="/browse" className="hover:text-white">Browse</Link>
          <span className="mx-2 text-white/30">/</span>
          <Link to={`/browse?cat=${encodeURIComponent(cls.category)}`} className="hover:text-white">{cls.category}</Link>
        </div>

        <div className="grid items-start gap-10 md:grid-cols-[1.05fr_1fr]">
          <div>
            {cls.badge && (
              <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-brand/15 px-3 py-1 text-xs font-semibold uppercase tracking-[0.15em] text-brand">
                <Sparkles size={13} /> {cls.badge}
              </div>
            )}
            <h1 className="heading-display text-display-lg text-white">
              {cls.title.split(' ').slice(0, -2).join(' ')}{' '}
              <span className="font-serif italic font-normal text-brand">{cls.title.split(' ').slice(-2).join(' ')}</span>
            </h1>

            <Link to={`/u/${cls.teacherId}`} className="mt-6 inline-flex items-center gap-3 text-white/80 hover:text-white">
              <Avatar name={cls.teacher} size="md" />
              <span>Taught by <span className="font-semibold text-white">{cls.teacher}</span></span>
            </Link>

            <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-white/70">
              <Meta icon={Star}   label={`${cls.rating.toFixed(1)} rating`} highlight />
              <Meta icon={Users2} label={`${cls.students.toLocaleString()} swappers`} />
              <Meta icon={Clock3} label={cls.duration} />
              <span className="rounded-full bg-white/10 px-2.5 py-1 text-xs font-semibold">{cls.level}</span>
            </div>

            <div className="mt-8 flex flex-wrap gap-3">
              <Button variant="secondary" size="lg" rightIcon={<ArrowRight size={18} />} onClick={handleRequest} disabled={disabled}>
                {disabledLabel ?? 'Request this swap'}
              </Button>
              <Button size="lg" className="bg-white/10 text-white hover:bg-white/20" leftIcon={<Bookmark size={16} />}>Save class</Button>
              <button className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20" aria-label="Share">
                <Share2 size={16} />
              </button>
            </div>
          </div>

          <div className="relative">
            <div className={`relative aspect-[16/10] overflow-hidden rounded-2xl bg-gradient-to-br ${cls.cover}`}>
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_25%_20%,rgba(255,255,255,0.35),transparent_55%)]" />
              <Icon size={240} strokeWidth={1} className="absolute -bottom-10 -right-8 text-white/65" />
              <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-white/90 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-ink shadow-sm">
                {cls.category}
              </span>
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

/* ── "What you'll swap" ────────────────────────────────────── */
function SwapCallout({ cls }: { cls: MockClass }) {
  return (
    <section className="bg-white">
      <div className="container-page py-14 md:py-20">
        <span className="text-xs font-semibold uppercase tracking-[0.16em] text-brand">The swap</span>
        <h2 className="heading-display mt-2 text-display-lg">
          You'll learn {cls.skill.toLowerCase()},
          <span className="font-serif italic font-normal"> they'll learn from you</span>.
        </h2>
        <p className="mt-4 max-w-2xl text-lg text-ink-muted">
          No payments, no subscriptions. You bring a skill you can teach, they bring this one — and you meet to swap.
        </p>
        <div className="mt-10 grid gap-5 md:grid-cols-[1fr_auto_1fr]">
          <SwapSide label="They teach" heading={cls.skill} sub={cls.title} iconColor="bg-brand-soft text-brand" user={cls.teacher} />
          <div className="flex items-center justify-center">
            <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-ink text-white shadow-card">
              <Repeat2 size={18} />
            </span>
          </div>
          <SwapSide label="You teach" heading="Anything from your profile" sub="Pick what to offer in return when you send the request." iconColor="bg-fuchsia-100 text-fuchsia-600" user="You" isYou />
        </div>
      </div>
    </section>
  );
}

function SwapSide({ label, heading, sub, iconColor, user, isYou }: { label: string; heading: string; sub: string; iconColor: string; user: string; isYou?: boolean }) {
  return (
    <div className="rounded-2xl border border-line bg-surface-alt p-6">
      <div className="flex items-center gap-3">
        <span className={cn('inline-flex h-10 w-10 items-center justify-center rounded-full text-sm font-semibold', iconColor)}>
          {isYou ? 'You' : user.split(' ').map((p) => p[0]).slice(0, 2).join('')}
        </span>
        <div>
          <div className="text-xs font-semibold uppercase tracking-[0.12em] text-ink-muted">{label}</div>
          <div className="text-sm font-semibold text-ink">{isYou ? 'Your skill' : user}</div>
        </div>
      </div>
      <h3 className="mt-5 text-2xl font-semibold text-ink">{heading}</h3>
      <p className="mt-2 text-[15px] leading-relaxed text-ink-muted">{sub}</p>
    </div>
  );
}

/* ── Outline / Teacher / Reviews / Related ─────────────────── */
function Outline({ cls }: { cls: MockClass }) {
  const sessions = outlineFor(cls);
  return (
    <section className="bg-surface-alt">
      <div className="container-page py-14 md:py-20">
        <div className="grid gap-12 md:grid-cols-[1fr_1.4fr]">
          <div>
            <span className="text-xs font-semibold uppercase tracking-[0.16em] text-brand">What you'll learn</span>
            <h2 className="heading-display mt-2 text-display-lg">A real path,<span className="font-serif italic font-normal"> session by session</span>.</h2>
            <p className="mt-4 text-lg text-ink-muted">{sessions.length} working sessions you'll do together, paced to your schedule.</p>
          </div>
          <ol className="overflow-hidden rounded-2xl border border-line bg-white">
            {sessions.map((s, i) => (
              <li key={s.title} className={cn('flex items-center gap-4 px-5 py-4', i !== 0 && 'border-t border-line')}>
                <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-surface-alt text-sm font-bold text-ink">{String(i + 1).padStart(2, '0')}</span>
                <div className="min-w-0 flex-1">
                  <div className="font-semibold text-ink">{s.title}</div>
                  <div className="text-xs text-ink-muted">~{s.minutes} min</div>
                </div>
                <Check size={16} className="shrink-0 text-ink-faint" />
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

function AboutTeacher({ cls }: { cls: MockClass }) {
  return (
    <section className="bg-white">
      <div className="container-page py-14 md:py-20">
        <span className="text-xs font-semibold uppercase tracking-[0.16em] text-brand">About the teacher</span>
        <h2 className="heading-display mt-2 text-display-lg">Meet<span className="font-serif italic font-normal"> {cls.teacher.split(' ')[0]}</span>.</h2>
        <div className="mt-8 grid gap-8 md:grid-cols-[auto_1fr] md:items-start">
          <div className="flex items-center gap-4 md:flex-col md:items-center md:gap-3 md:text-center">
            <Avatar name={cls.teacher} size="xl" />
            <div className="md:text-center">
              <div className="text-lg font-semibold">{cls.teacher}</div>
              <div className="text-sm text-ink-muted">{cls.skill} teacher</div>
              <StarRating value={cls.rating} size={14} showNumber className="mt-1 justify-center" />
            </div>
          </div>
          <div>
            <p className="text-lg leading-relaxed text-ink-muted">{bioFor(cls)}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link to={`/u/${cls.teacherId}`}><Button variant="outline">View full profile</Button></Link>
              <Button variant="ghost" leftIcon={<MessageSquare size={16} />}>Message</Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function ReviewsSection({ cls }: { cls: MockClass }) {
  const reviews = mockReviewsFor(cls);
  return (
    <section className="bg-surface-alt">
      <div className="container-page py-14 md:py-20">
        <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
          <div>
            <span className="text-xs font-semibold uppercase tracking-[0.16em] text-brand">Reviews</span>
            <h2 className="heading-display mt-2 text-display-lg">What swappers<span className="font-serif italic font-normal"> say</span>.</h2>
          </div>
          <div className="flex items-center gap-3 rounded-2xl border border-line bg-white px-5 py-4">
            <div className="text-3xl font-bold leading-none">{cls.rating.toFixed(1)}</div>
            <div>
              <StarRating value={cls.rating} size={14} />
              <div className="text-xs text-ink-muted">{cls.students.toLocaleString()} swappers</div>
            </div>
          </div>
        </div>
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {reviews.map((r) => (
            <div key={r.name} className="rounded-2xl border border-line bg-white p-5">
              <div className="flex items-center gap-3">
                <Avatar name={r.name} size="sm" />
                <div>
                  <div className="text-sm font-semibold">{r.name}</div>
                  <div className="text-xs text-ink-muted">{r.date}</div>
                </div>
              </div>
              <StarRating value={r.rating} size={13} className="mt-3" />
              <p className="mt-3 text-[15px] leading-relaxed text-ink">
                <span className="font-serif italic text-brand">“</span>{r.comment}<span className="font-serif italic text-brand">”</span>
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function RelatedRow({ cls, allUsers }: { cls: MockClass; allUsers: import('@/types').User[] }) {
  const related = useMemo<MockClass[]>(() => {
    const all = allUsers.flatMap(userToClasses);
    return all.filter((c) => c.id !== cls.id && c.category === cls.category).slice(0, 4);
  }, [allUsers, cls.id, cls.category]);
  const [el, setEl] = useState<HTMLDivElement | null>(null);
  const scrollBy = (d: number) => el?.scrollBy({ left: d, behavior: 'smooth' });
  if (!related.length) return null;
  return (
    <section className="bg-white">
      <div className="container-page py-14 md:py-20">
        <div className="mb-5 flex items-end justify-between gap-3">
          <div>
            <h2 className="heading-display text-2xl md:text-3xl">More like this</h2>
            <p className="mt-1 text-sm text-ink-muted">Other classes you might want to swap into.</p>
          </div>
          <div className="hidden items-center gap-1 md:flex">
            <button onClick={() => scrollBy(-360)} aria-label="Scroll left" className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-line bg-white text-ink-muted hover:border-ink hover:text-ink"><ChevronLeft size={18} /></button>
            <button onClick={() => scrollBy(360)}  aria-label="Scroll right" className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-line bg-white text-ink-muted hover:border-ink hover:text-ink"><ChevronRight size={18} /></button>
          </div>
        </div>
        <div ref={setEl} className="-mx-5 flex snap-x snap-mandatory gap-5 overflow-x-auto px-5 pb-3 scrollbar-none">
          {related.map((r) => (
            <div key={r.id} className="w-[78%] shrink-0 snap-start sm:w-[330px] lg:w-[300px]">
              <RelatedCard c={r} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function RelatedCard({ c }: { c: MockClass }) {
  const Icon = c.icon;
  return (
    <Link to={`/class/${c.id}`} className="block overflow-hidden rounded-2xl border border-line bg-white shadow-card transition-all hover:-translate-y-0.5 hover:shadow-hover">
      <div className={`relative aspect-[4/3] bg-gradient-to-br ${c.cover}`}>
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_25%_20%,rgba(255,255,255,0.35),transparent_55%)]" />
        <Icon size={84} strokeWidth={1.25} className="absolute -bottom-3 -right-3 text-white/70" />
        <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-ink shadow-sm">{c.category}</span>
      </div>
      <div className="p-4">
        <h4 className="line-clamp-2 text-[15px] font-semibold leading-snug">{c.title}</h4>
        <div className="mt-2 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Avatar name={c.teacher} size="sm" />
            <span className="truncate text-xs text-ink-muted">{c.teacher}</span>
          </div>
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-ink">
            <Star size={11} className="fill-amber-400 text-amber-400" /> {c.rating.toFixed(1)}
          </span>
        </div>
      </div>
    </Link>
  );
}

/* ── Sticky bottom bar + Swap modal ────────────────────────── */
function StickyBottomBar({ cls, onRequest }: { cls: MockClass; onRequest: () => void }) {
  const navigate = useNavigate();
  return (
    <div className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-white px-4 py-3 shadow-[0_-8px_24px_-12px_rgba(15,15,15,0.15)] md:hidden">
      <div className="flex items-center gap-3">
        <div className="min-w-0 flex-1">
          <div className="truncate text-sm font-semibold">{cls.title}</div>
          <div className="truncate text-xs text-ink-muted">with {cls.teacher}</div>
        </div>
        <Button
          variant="secondary"
          size="sm"
          rightIcon={<ArrowRight size={14} />}
          onClick={() => (auth.isAuthed() ? onRequest() : navigate('/login'))}
        >Swap</Button>
      </div>
    </div>
  );
}

/** Class-detail swap modal — preselects the skill from the current class. */
function SwapModal({ open, onClose, target, preselectedSkill }: {
  open: boolean; onClose: () => void;
  target: import('@/types').User; preselectedSkill: string;
}) {
  const { data: me } = useMe();
  const send = useSendMatch();
  const [skillFromMe, setSkillFromMe] = useState<string | null>(null);
  const [note, setNote] = useState('');
  const cover = styleFor(preselectedSkill).cover;

  if (!me) return null;

  async function submit() {
    if (!skillFromMe) return;
    try {
      await send.mutateAsync({
        receiver: target._id,
        skillOfferedBySender: skillFromMe,
        skillOfferedByReceiver: preselectedSkill,
      });
      setSkillFromMe(null);
      setNote('');
      onClose();
    } catch { /* shown below */ }
  }

  const apiError = (send.error as { response?: { data?: { message?: string } } } | null)?.response?.data?.message;

  return (
    <Modal open={open} onClose={onClose} title={`Swap with ${target.name}`} size="lg">
      <div className="space-y-6">
        <div className="rounded-2xl border border-line bg-surface-alt p-4">
          <div className="text-xs font-semibold uppercase tracking-[0.12em] text-ink-muted">You'll learn</div>
          <div className="mt-2 flex items-center gap-3">
            <span className={`inline-block h-10 w-10 rounded-full bg-gradient-to-br ${cover}`} aria-hidden />
            <div>
              <div className="text-base font-semibold">{preselectedSkill}</div>
              <div className="text-xs text-ink-muted">From {target.name}</div>
            </div>
          </div>
        </div>

        <div>
          <div className="mb-2 text-sm font-semibold">What will you teach in return?</div>
          {me.skillsToTeach.length === 0 ? (
            <div className="rounded-lg bg-surface-alt p-4 text-sm text-ink-muted">
              You haven't added any skills yet. <Link to="/profile" className="font-semibold text-brand hover:underline">Edit your profile</Link> to add one.
            </div>
          ) : (
            <div className="flex flex-wrap gap-2">
              {me.skillsToTeach.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSkillFromMe(s)}
                  className={`rounded-full border px-3 py-1.5 text-sm transition-colors ${
                    skillFromMe === s ? 'border-ink bg-ink text-white' : 'border-line bg-white text-ink hover:border-ink'
                  }`}
                >{s}</button>
              ))}
            </div>
          )}
        </div>

        <Textarea label="Optional note" value={note} onChange={(e) => setNote(e.target.value)} placeholder="Hi! I'd love to swap…" />

        {skillFromMe && (
          <div className="rounded-xl bg-surface-alt p-4">
            <div className="text-xs font-semibold uppercase tracking-wide text-ink-muted">Summary</div>
            <div className="mt-2 flex items-center gap-3 text-sm">
              <SkillTag variant="learn">{preselectedSkill}</SkillTag>
              <Repeat2 size={16} className="text-ink-muted" />
              <SkillTag variant="teach">{skillFromMe}</SkillTag>
            </div>
          </div>
        )}

        {apiError && <div className="rounded-lg bg-danger/10 px-3 py-2 text-sm text-danger">{apiError}</div>}

        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button variant="secondary" onClick={submit} loading={send.isPending} disabled={!skillFromMe}>Send request</Button>
        </div>
      </div>
    </Modal>
  );
}
