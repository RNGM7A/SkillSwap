import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Bell, ChevronDown, Search } from 'lucide-react';
import { useMatches, useMe } from '@/lib/queries';
import type { User } from '@/types';
import { auth } from '@/lib/auth';
import { Button } from '@/components/ui/Button';
import { Avatar } from '@/components/ui/Avatar';
import { Logo } from '@/components/ui/Logo';
import { CATEGORIES } from '@/lib/mockClasses';
import { cn } from '@/lib/cn';

export function Navbar() {
  const { data: me } = useMe();
  const { data: matches = [] } = useMatches();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const pendingIncoming = me
    ? matches.filter(
        (m) =>
          m.status === 'pending'
          && typeof m.receiver !== 'string'
          && (m.receiver as User)._id === me._id,
      ).length
    : 0;
  const [browseOpen, setBrowseOpen] = useState(false);
  const [q, setQ] = useState('');
  const browseRef = useRef<HTMLDivElement>(null);

  // close Browse dropdown on outside click
  useEffect(() => {
    if (!browseOpen) return;
    function handler(e: MouseEvent) {
      if (browseRef.current && !browseRef.current.contains(e.target as Node)) {
        setBrowseOpen(false);
      }
    }
    window.addEventListener('mousedown', handler);
    return () => window.removeEventListener('mousedown', handler);
  }, [browseOpen]);

  function logout() {
    auth.clear();
    navigate('/');
    location.reload();
  }

  function submitSearch(e: React.FormEvent) {
    e.preventDefault();
    const params = q.trim() ? `?q=${encodeURIComponent(q.trim())}` : '';
    navigate(`/browse${params}`);
  }

  const navLinkCls = ({ isActive }: { isActive: boolean }) =>
    cn(
      'text-sm font-semibold px-3 py-2 rounded-full transition-colors',
      isActive ? 'text-ink bg-surface-alt' : 'text-ink-muted hover:text-ink',
    );

  // Show the Skillshare-style "with search" toolbar on /browse and any authed page.
  const showSearchBar = pathname.startsWith('/browse') || !!me;

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-white/95 backdrop-blur">
      <div className="container-page flex h-16 items-center gap-4 md:gap-6">
        {/* Logo */}
        <Link to={me ? '/dashboard' : '/'} className="shrink-0">
          <Logo size={24} />
        </Link>

        {/* Browse dropdown */}
        <div className="relative hidden md:block" ref={browseRef}>
          <button
            onClick={() => setBrowseOpen((v) => !v)}
            className={cn(
              'inline-flex items-center gap-1 rounded-full px-3 py-2 text-sm font-semibold transition-colors',
              browseOpen ? 'bg-surface-alt text-ink' : 'text-ink-muted hover:text-ink',
            )}
          >
            Browse
            <ChevronDown size={14} className={cn('transition-transform', browseOpen && 'rotate-180')} />
          </button>
          {browseOpen && (
            <div className="absolute left-0 top-full z-40 mt-2 w-[440px] rounded-2xl border border-line bg-white p-4 shadow-[0_24px_40px_-12px_rgba(15,15,15,0.18)]">
              <div className="mb-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-ink-muted">
                Categories
              </div>
              <div className="grid grid-cols-2 gap-1">
                {CATEGORIES.filter((c) => c !== 'All').map((c) => (
                  <Link
                    key={c}
                    to={`/browse?cat=${encodeURIComponent(c)}`}
                    onClick={() => setBrowseOpen(false)}
                    className="rounded-lg px-3 py-2 text-sm font-medium text-ink hover:bg-surface-alt"
                  >
                    {c}
                  </Link>
                ))}
              </div>
              <div className="mt-3 border-t border-line pt-3">
                <Link
                  to="/browse"
                  onClick={() => setBrowseOpen(false)}
                  className="inline-flex items-center gap-2 text-sm font-semibold text-brand hover:underline"
                >
                  See all classes →
                </Link>
              </div>
            </div>
          )}
        </div>

        {/* Logged-in extra nav */}
        {me && (
          <nav className="hidden items-center gap-1 lg:flex">
            <NavLink to="/dashboard" className={navLinkCls}>Home</NavLink>
            <NavLink to="/matches"   className={navLinkCls}>Swaps</NavLink>
            <NavLink to="/messages"  className={navLinkCls}>Messages</NavLink>
          </nav>
        )}

        {/* Search bar (Skillshare-style) */}
        {showSearchBar ? (
          <form onSubmit={submitSearch} className="relative flex-1 max-w-2xl">
            <Search
              size={16}
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-muted"
            />
            <input
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search classes, skills, teachers…"
              className="h-11 w-full rounded-full border border-line bg-surface-alt pl-11 pr-4 text-sm text-ink placeholder:text-ink-muted focus:border-ink focus:bg-white focus:outline-none focus:ring-2 focus:ring-ink/10"
            />
          </form>
        ) : (
          <div className="flex-1" />
        )}

        {/* Right side */}
        <div className="flex shrink-0 items-center gap-2">
          {me ? (
            <>
              <button
                onClick={() => navigate('/dashboard')}
                className="relative hidden h-10 w-10 items-center justify-center rounded-full text-ink-muted hover:bg-surface-alt hover:text-ink sm:inline-flex"
                aria-label={`Notifications${pendingIncoming ? ` (${pendingIncoming} pending)` : ''}`}
              >
                <Bell size={18} />
                {pendingIncoming > 0 && (
                  <span className="absolute right-1 top-1 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-brand px-1 text-[10px] font-bold leading-none text-white ring-2 ring-white">
                    {pendingIncoming > 9 ? '9+' : pendingIncoming}
                  </span>
                )}
              </button>
              <Link to="/profile" className="flex items-center gap-2 rounded-full p-1 pr-3 hover:bg-surface-alt">
                <Avatar name={me.name} size="sm" />
                <span className="hidden text-sm font-semibold sm:inline">{me.name.split(' ')[0]}</span>
              </Link>
              <Button variant="ghost" size="sm" onClick={logout}>Log out</Button>
            </>
          ) : (
            <>
              <Link to="/login" className="hidden text-sm font-semibold text-ink hover:underline sm:inline">Sign in</Link>
              <Link to="/register">
                <Button variant="secondary" size="sm">Sign up</Button>
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
