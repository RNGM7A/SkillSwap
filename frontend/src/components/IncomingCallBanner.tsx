import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Phone, PhoneOff, Video } from 'lucide-react';
import { useMatches, useMe } from '@/lib/queries';
import { Avatar } from '@/components/ui/Avatar';
import type { Match, User } from '@/types';

// Window during which a "just started" call is still considered ringing
const RING_WINDOW_MS = 35 * 1000;

export function IncomingCallBanner() {
  const { data: me } = useMe();
  const { data: matches = [] } = useMatches();
  const navigate = useNavigate();
  const location = useLocation();
  const [dismissed, setDismissed] = useState<Record<string, number>>({});

  // Hide on the session page itself (you're already in the call)
  const onSessionPage = location.pathname.startsWith('/session/');

  // Pick the freshest active incoming call
  const incoming = !me || onSessionPage
    ? null
    : matches
        .filter((m): m is Match & { lastCallStartedAt: string; lastCallStartedBy: string } =>
          !!m.lastCallStartedAt && !!m.lastCallStartedBy
          && m.lastCallStartedBy !== me._id
          && Date.now() - new Date(m.lastCallStartedAt).getTime() < RING_WINDOW_MS
          && (dismissed[m._id] ?? 0) < new Date(m.lastCallStartedAt).getTime()
        )
        .sort((a, b) =>
          new Date(b.lastCallStartedAt).getTime() - new Date(a.lastCallStartedAt).getTime()
        )[0];

  // Auto-hide after the ring window elapses (re-render trigger)
  const [, setTick] = useState(0);
  useEffect(() => {
    if (!incoming) return;
    const id = setInterval(() => setTick((t) => t + 1), 1000);
    return () => clearInterval(id);
  }, [incoming]);

  if (!incoming || !me) return null;

  const other = (
    typeof incoming.sender !== 'string' && (incoming.sender as User)._id !== me._id
      ? incoming.sender
      : incoming.receiver
  ) as User;

  function accept() {
    navigate(`/session/${incoming!._id}`);
  }
  function decline() {
    setDismissed((d) => ({ ...d, [incoming!._id]: Date.now() }));
  }

  return (
    <div className="fixed left-1/2 top-4 z-[60] w-[min(92vw,440px)] -translate-x-1/2">
      <div className="overflow-hidden rounded-2xl border border-brand/30 bg-white shadow-[0_18px_48px_-12px_rgba(0,174,239,0.5)] ring-1 ring-brand/10">
        <div className="flex items-center gap-3 px-4 py-3">
          <div className="relative">
            <Avatar name={other.name} size="md" />
            <span className="absolute -bottom-0.5 -right-0.5 inline-flex h-3.5 w-3.5 items-center justify-center rounded-full bg-brand ring-2 ring-white">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand opacity-75" />
            </span>
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-brand">
              <Video size={12} /> Incoming call
            </div>
            <div className="truncate font-semibold text-ink">{other.name}</div>
            <div className="truncate text-xs text-ink-muted">
              {incoming.skillOfferedBySender} ↔ {incoming.skillOfferedByReceiver}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={decline}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-surface-alt text-ink hover:bg-line"
              aria-label="Dismiss"
            >
              <PhoneOff size={16} />
            </button>
            <button
              onClick={accept}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-brand text-white shadow-lg shadow-brand/30 hover:bg-brand-hover"
              aria-label="Join call"
            >
              <Phone size={16} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
