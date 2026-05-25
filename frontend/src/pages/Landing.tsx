import { Link } from 'react-router-dom';
import { ArrowRight, Check, Compass, HeartHandshake, Sprout } from 'lucide-react';
import type { ComponentType } from 'react';
import { Button } from '@/components/ui/Button';
import { Logo } from '@/components/ui/Logo';

type LucideIcon = ComponentType<{ size?: number; className?: string; strokeWidth?: number }>;

export function Landing() {
  return (
    <>
      <Hero />
      <Features />
      <Testimonials />
      <FinalCta />
    </>
  );
}

/* ── 1. HERO (black) ───────────────────────────────────────── */
function Hero() {
  const bullets = [
    'Free forever — no subscriptions, no paywalls.',
    'Match with people who teach what you want to learn.',
    'Trade a skill you already know, on your own schedule.',
    'Verified members, real reviews, real progress.',
  ];

  return (
    <section className="relative -mt-px overflow-hidden bg-ink text-white">
      {/* atmospheric glows */}
      <div className="pointer-events-none absolute -left-32 -top-32 h-[28rem] w-[28rem] rounded-full bg-brand/25 blur-[120px]" />
      <div className="pointer-events-none absolute -right-32 top-40 h-[26rem] w-[26rem] rounded-full bg-fuchsia-500/15 blur-[120px]" />

      <div className="container-page relative pt-20 pb-24 md:pt-28 md:pb-32">
        <div className="grid items-start gap-14 md:grid-cols-2">
          {/* Left: headline + CTA */}
          <div>
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-medium text-white/80 backdrop-blur">
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-brand" />
              Free forever — no payments
            </div>

            <h1 className="heading-display text-display-xl text-white">
              Real learning,
              <br />
              made
              <span className="font-serif italic font-normal text-brand"> real simple</span>.
            </h1>

            <p className="mt-6 max-w-md text-lg leading-relaxed text-white/70">
              SkillSwap is a free community where people teach what they know — and learn from each other in return.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-3">
              <Link to="/register">
                <Button variant="secondary" size="lg" rightIcon={<ArrowRight size={18} />}>
                  Sign up — it's free
                </Button>
              </Link>
              <Link to="/login">
                <Button size="lg" className="bg-white/10 text-white hover:bg-white/20">
                  I already have an account
                </Button>
              </Link>
            </div>
          </div>

          {/* Right: bullet list */}
          <ul className="mt-2 space-y-5 md:mt-3">
            {bullets.map((b) => (
              <li key={b} className="flex items-start gap-4">
                <span className="mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand text-white">
                  <Check size={16} strokeWidth={3} />
                </span>
                <span className="text-lg font-semibold leading-snug text-white md:text-xl">{b}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Stats row — like Skillshare's "425k+ MEMBERS" cards */}
        <div className="mt-16 grid gap-3 sm:grid-cols-2 md:mt-20 md:grid-cols-4">
          <StatCard value="6,400+" label="Members" />
          <StatCard value="18k" label="Swaps completed" />
          <StatCard value="120+" label="Skills shared" />
          <StatCard value="4.8★" label="Member rating" />
        </div>
      </div>
    </section>
  );
}

function StatCard({ value, label }: { value: string; label: string }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.04] px-6 py-7 text-center transition-colors hover:bg-white/[0.07]">
      <div className="heading-display text-3xl font-bold text-white md:text-4xl">{value}</div>
      <div className="mt-1 text-xs font-semibold uppercase tracking-[0.18em] text-white/60">{label}</div>
    </div>
  );
}

/* ── 2. FEATURES (white) ───────────────────────────────────── */
function Features() {
  return (
    <section className="bg-surface">
      <div className="container-page py-24 md:py-32">
        <div className="grid items-center gap-16 md:grid-cols-2">
          {/* Left: features */}
          <div>
            <h2 className="heading-display text-display-lg">
              A space to
              <span className="font-serif italic font-normal text-brand"> grow together</span>.
            </h2>
            <p className="mt-5 max-w-md text-lg text-ink-muted">
              Three simple ways SkillSwap helps you trade what you know for what you've always wanted to learn.
            </p>
            <div className="mt-10 space-y-8">
              <Feature
                icon={Compass}
                color="bg-brand-soft text-brand"
                title="Find your people"
                body="We surface members whose skills overlap with yours. No endless scrolling — just real matches."
              />
              <Feature
                icon={HeartHandshake}
                color="bg-fuchsia-100 text-fuchsia-600"
                title="Connect like neighbours"
                body="Send a swap request, exchange a few messages, agree on a time. No subscriptions, no paywalls."
              />
              <Feature
                icon={Sprout}
                color="bg-emerald-100 text-emerald-700"
                title="Grow what you know"
                body="Teach what you love, learn what's next. Build a reputation through real reviews from real members."
              />
            </div>
          </div>

          {/* Right: polaroid-style collage */}
          <div className="relative h-[440px] md:h-[520px]">
            <Polaroid name="Maya" subtitle="Spanish · Salsa" cover="from-fuchsia-500 to-pink-400"  className="absolute left-2 top-4 rotate-[-7deg]" />
            <Polaroid name="Yusuf" subtitle="React · TypeScript" cover="from-sky-500 to-cyan-400"    className="absolute right-0 top-0 rotate-[6deg]" />
            <Polaroid name="Priya" subtitle="Watercolor"        cover="from-violet-500 to-indigo-400" className="absolute left-10 top-44 rotate-[3deg]" />
            <Polaroid name="Tomás" subtitle="Guitar"            cover="from-rose-500 to-orange-400"   className="absolute right-6 top-56 rotate-[-4deg]" />
            <Polaroid name="Hana"  subtitle="Bread baking"      cover="from-amber-500 to-yellow-400"  className="absolute left-24 bottom-2 rotate-[-2deg]" />
          </div>
        </div>
      </div>
    </section>
  );
}

function Feature({ icon: Icon, color, title, body }: { icon: LucideIcon; color: string; title: string; body: string }) {
  return (
    <div className="flex items-start gap-5">
      <span className={`inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${color}`}>
        <Icon size={24} strokeWidth={2} />
      </span>
      <div>
        <h3 className="text-xl font-semibold">{title}</h3>
        <p className="mt-1.5 text-[15px] leading-relaxed text-ink-muted">{body}</p>
      </div>
    </div>
  );
}

function Polaroid({ name, subtitle, cover, className = '' }: { name: string; subtitle: string; cover: string; className?: string }) {
  return (
    <div className={`w-44 rounded-xl bg-white p-3 shadow-[0_18px_40px_-12px_rgba(15,15,15,0.25)] ${className}`}>
      <div className={`relative aspect-square overflow-hidden rounded-md bg-gradient-to-br ${cover}`}>
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_25%_20%,rgba(255,255,255,0.35),transparent_55%)]" />
        <FaceDoodle className="absolute inset-0 m-auto h-24 w-24 text-white/90" />
      </div>
      <div className="px-1 pt-3 pb-1">
        <div className="text-sm font-semibold leading-tight">{name}</div>
        <div className="text-[11px] text-ink-muted">{subtitle}</div>
      </div>
    </div>
  );
}

/* ── 3. TESTIMONIALS (black, like "Why Students Love Skillshare" inverted) */
function Testimonials() {
  const quotes = [
    { name: 'Rachel R.', quote: 'I traded design lessons for Spanish. Six months later I can hold a real conversation — and I made a friend on another continent.' },
    { name: 'Katrina F.', quote: "Best thing I've done all year. There's something special about learning from someone who's just one step ahead of you." },
    { name: 'Elli V.', quote: 'I love that SkillSwap is a place where I can find other curious people and we support each other on the journey.' },
    { name: 'Savonne M.', quote: 'It levels me up while letting me explore. Members bring vibrant personalities and real insight — it doesn\'t feel like a course.' },
  ];

  return (
    <section className="bg-ink text-white">
      <div className="container-page py-24 md:py-32">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="heading-display text-display-lg text-white">
            Why members
            <span className="font-serif italic font-normal text-brand"> love SkillSwap</span>.
          </h2>
          <p className="mt-4 text-lg text-white/70">A few words from the people swapping right now.</p>
        </div>

        <div className="mt-16 grid gap-x-10 gap-y-14 md:grid-cols-2">
          {quotes.map((q) => (
            <Quote key={q.name} {...q} />
          ))}
        </div>
      </div>
    </section>
  );
}

function Quote({ name, quote }: { name: string; quote: string }) {
  return (
    <figure className="flex flex-col">
      <div className="flex items-center gap-3">
        <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-brand">
          <FaceDoodle className="h-7 w-7 text-ink" />
        </span>
        <figcaption className="text-base font-semibold text-white">{name}</figcaption>
      </div>
      <div className="my-5 h-px w-16 bg-white/20" />
      <blockquote className="text-lg leading-relaxed text-white/85">
        <span className="font-serif italic text-brand">“</span>
        {quote}
        <span className="font-serif italic text-brand">”</span>
      </blockquote>
    </figure>
  );
}

/* ── 4. FINAL CTA (black, big) ─────────────────────────────── */
function FinalCta() {
  return (
    <section className="bg-ink">
      <div className="container-page pb-24 md:pb-28">
        <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-white/[0.04] p-10 text-white md:p-16">
          <div className="absolute -left-16 -top-16 h-72 w-72 rounded-full bg-brand/30 blur-[100px]" />
          <div className="absolute -right-16 -bottom-16 h-72 w-72 rounded-full bg-fuchsia-500/20 blur-[100px]" />
          <div className="relative grid items-center gap-8 md:grid-cols-[1.3fr_auto]">
            <div>
              <Logo size={22} variant="light" className="mb-5" />
              <h2 className="heading-display text-display-lg text-white">
                Your first swap
                <span className="font-serif italic font-normal text-brand"> is on us</span>.
              </h2>
              <p className="mt-3 max-w-lg text-white/70">
                Every swap on SkillSwap is. Create a profile in under a minute and start matching today.
              </p>
            </div>
            <div className="flex gap-3">
              <Link to="/register">
                <Button variant="secondary" size="lg" rightIcon={<ArrowRight size={18} />}>
                  Create my profile
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ── Decorative face doodle — Skillshare-style line illustration ── */
function FaceDoodle({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden
    >
      {/* curly hair */}
      <path d="M14 18c1-4 4-8 10-8s9 4 10 8" />
      <circle cx="13" cy="14" r="1.7" />
      <circle cx="22" cy="9"  r="1.7" />
      <circle cx="31" cy="11" r="1.7" />
      <circle cx="35" cy="16" r="1.7" />
      {/* face oval */}
      <path d="M16 22c0 7 4 14 8 14s8-7 8-14" />
      {/* eyes */}
      <circle cx="20" cy="24" r="0.9" fill="currentColor" />
      <circle cx="28" cy="24" r="0.9" fill="currentColor" />
      {/* squiggle smile */}
      <path d="M20 30c1 1 2.5 1.5 4 1.5s3-.5 4-1.5" />
    </svg>
  );
}

