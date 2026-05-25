import { useState } from 'react';
import { Card, CardBody } from '@/components/ui/Card';
import { Avatar } from '@/components/ui/Avatar';
import { SkillTag } from '@/components/ui/SkillTag';
import { Button } from '@/components/ui/Button';
import { useMatches, useMe, useRespondMatch } from '@/lib/queries';
import type { Match, MatchStatus, User } from '@/types';
import { Link } from 'react-router-dom';
import { Repeat2, Check, X, Inbox, Video } from 'lucide-react';
import { cn } from '@/lib/cn';
import { formatDistanceToNow } from 'date-fns';

const TABS: { key: 'all' | MatchStatus; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'pending', label: 'Pending' },
  { key: 'accepted', label: 'Accepted' },
  { key: 'rejected', label: 'Declined' },
];

export function Matches() {
  const { data: matches = [], isLoading } = useMatches();
  const { data: me } = useMe();
  const respond = useRespondMatch();
  const [tab, setTab] = useState<'all' | MatchStatus>('all');

  const visible = matches.filter((m) => tab === 'all' || m.status === tab);

  return (
    <div className="container-page py-10">
      <h1 className="heading-display text-display-lg">Your swaps</h1>
      <p className="mt-2 text-ink-muted">Track every request you've sent or received.</p>

      <div className="mt-6 flex gap-2 border-b border-line">
        {TABS.map((t) => {
          const count = t.key === 'all' ? matches.length : matches.filter((m) => m.status === t.key).length;
          return (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={cn(
                'relative px-4 py-3 text-sm font-medium',
                tab === t.key ? 'text-ink' : 'text-ink-muted hover:text-ink',
              )}
            >
              {t.label} <span className="ml-1 text-ink-faint">{count}</span>
              {tab === t.key && <span className="absolute inset-x-2 bottom-0 h-0.5 rounded-full bg-ink" />}
            </button>
          );
        })}
      </div>

      <div className="mt-6 space-y-3">
        {isLoading ? (
          <Card><CardBody className="py-10 text-center text-ink-muted">Loading…</CardBody></Card>
        ) : visible.length === 0 ? (
          <Card><CardBody className="flex flex-col items-center gap-2 py-16 text-center text-ink-muted">
            <Inbox size={28} className="text-ink-faint" />
            Nothing here yet.
          </CardBody></Card>
        ) : (
          visible.map((m) => (
            <MatchRow
              key={m._id}
              m={m}
              meId={me?._id}
              onAccept={() => respond.mutate({ id: m._id, status: 'accepted' })}
              onReject={() => respond.mutate({ id: m._id, status: 'rejected' })}
            />
          ))
        )}
      </div>
    </div>
  );
}

function MatchRow({ m, meId, onAccept, onReject }: {
  m: Match; meId?: string; onAccept: () => void; onReject: () => void;
}) {
  const sender = m.sender as User;
  const receiver = m.receiver as User;
  const iAmReceiver = receiver._id === meId;
  const other = iAmReceiver ? sender : receiver;
  const direction = iAmReceiver ? 'Incoming' : 'Outgoing';

  return (
    <Card>
      <CardBody className="flex flex-wrap items-center gap-4">
        <Avatar name={other.name} size="md" />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="font-semibold">{other.name}</span>
            <span className="rounded-full bg-surface-alt px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-ink-muted">
              {direction}
            </span>
            <StatusPill status={m.status} />
          </div>
          <div className="mt-1.5 flex flex-wrap items-center gap-2 text-sm">
            <SkillTag variant={iAmReceiver ? 'learn' : 'teach'}>{m.skillOfferedBySender}</SkillTag>
            <Repeat2 size={14} className="text-ink-muted" />
            <SkillTag variant={iAmReceiver ? 'teach' : 'learn'}>{m.skillOfferedByReceiver}</SkillTag>
            <span className="ml-1 text-xs text-ink-muted">· {formatDistanceToNow(new Date(m.createdAt), { addSuffix: true })}</span>
          </div>
        </div>
        {iAmReceiver && m.status === 'pending' && (
          <div className="flex gap-2">
            <Button size="sm" variant="outline" leftIcon={<X size={14} />} onClick={onReject}>Decline</Button>
            <Button size="sm" variant="secondary" leftIcon={<Check size={14} />} onClick={onAccept}>Accept</Button>
          </div>
        )}
        {m.status === 'accepted' && (
          <Link to={`/session/${m._id}`}>
            <Button size="sm" variant="secondary" leftIcon={<Video size={14} />}>Start video</Button>
          </Link>
        )}
      </CardBody>
    </Card>
  );
}

function StatusPill({ status }: { status: MatchStatus }) {
  const map: Record<MatchStatus, string> = {
    pending: 'bg-yellow-100 text-yellow-800',
    accepted: 'bg-emerald-100 text-emerald-800',
    rejected: 'bg-red-100 text-red-700',
  };
  return <span className={cn('rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide', map[status])}>{status}</span>;
}
