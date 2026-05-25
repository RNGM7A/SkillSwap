import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Loader2, Video } from 'lucide-react';
// The package ships a custom-element web component; declare it for JSX.
import '@whereby.com/browser-sdk/embed';
import { useMatches, useMe, useStartSession } from '@/lib/queries';
import { Button } from '@/components/ui/Button';
import { Avatar } from '@/components/ui/Avatar';
import { SkillTag } from '@/components/ui/SkillTag';
import type { Match, SessionInfo, User } from '@/types';

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace JSX {
    interface IntrinsicElements {
      'whereby-embed': React.DetailedHTMLProps<
        React.HTMLAttributes<HTMLElement> & {
          room: string;
          displayName?: string;
          minimal?: '' | 'on' | 'off';
        },
        HTMLElement
      >;
    }
  }
}

export function Session() {
  const { id } = useParams<{ id: string }>();
  const { data: me } = useMe();
  const { data: matches = [] } = useMatches();
  const startSession = useStartSession();
  const [session, setSession] = useState<SessionInfo | null>(null);
  const [error, setError] = useState<string | null>(null);

  const match = matches.find((m) => m._id === id);
  const other =
    match && me
      ? (typeof match.sender !== 'string' && (match.sender as User)._id === me._id
          ? (match.receiver as User)
          : (match.sender as User))
      : null;

  // Kick off room creation as soon as we know which match we're on
  useEffect(() => {
    if (!id || session || startSession.isPending) return;
    startSession.mutateAsync(id).then(setSession).catch((err) => {
      const msg =
        (err?.response?.data as { message?: string } | undefined)?.message ||
        'Could not start the session';
      setError(msg);
    });
  }, [id, session, startSession]);

  if (!id) return null;

  return (
    <div className="flex min-h-[calc(100vh-4rem)] flex-col bg-ink text-white">
      {/* Top bar */}
      <div className="border-b border-white/10 bg-ink/95 backdrop-blur">
        <div className="container-page flex h-14 items-center justify-between gap-4">
          <Link to="/matches" className="inline-flex items-center gap-2 text-sm font-semibold text-white/80 hover:text-white">
            <ArrowLeft size={16} /> Back to swaps
          </Link>
          {match && other && <SessionMeta match={match} other={other} />}
          <div className="hidden text-xs text-white/50 sm:block">
            Powered by Whereby
          </div>
        </div>
      </div>

      {/* Video stage */}
      <div className="relative flex-1">
        {error ? (
          <ErrorState message={error} />
        ) : session ? (
          <whereby-embed
            room={session.roomUrl}
            displayName={me?.name}
            style={{ position: 'absolute', top: '0', left: '0', width: '100%', height: '100%', display: 'block' }}
          />
        ) : (
          <Loading />
        )}
      </div>
    </div>
  );
}

function SessionMeta({ match, other }: { match: Match; other: User }) {
  return (
    <div className="flex items-center gap-3 text-sm">
      <Avatar name={other.name} size="sm" />
      <div className="hidden text-left sm:block">
        <div className="font-semibold text-white">{other.name}</div>
        <div className="text-xs text-white/60">Live swap</div>
      </div>
      <div className="hidden items-center gap-2 sm:flex">
        <SkillTag variant="learn">{match.skillOfferedByReceiver}</SkillTag>
        <span className="text-white/40">↔</span>
        <SkillTag variant="teach">{match.skillOfferedBySender}</SkillTag>
      </div>
    </div>
  );
}

function Loading() {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-4 p-8 text-center">
      <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-brand/15 text-brand">
        <Loader2 size={22} className="animate-spin" />
      </span>
      <div className="text-lg font-semibold text-white">Setting up your video room…</div>
      <div className="max-w-sm text-sm text-white/60">Creating a private space just for the two of you. Takes about a second.</div>
    </div>
  );
}

function ErrorState({ message }: { message: string }) {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-4 p-8 text-center">
      <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-danger/15 text-danger">
        <Video size={22} />
      </span>
      <div className="text-lg font-semibold text-white">Couldn't start the session</div>
      <div className="max-w-sm text-sm text-white/60">{message}</div>
      <Link to="/matches">
        <Button variant="secondary">Back to swaps</Button>
      </Link>
    </div>
  );
}
