import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useMe, useSuggestions, useMatches, useRespondMatch } from '@/lib/queries';
import { UserCard } from '@/components/UserCard';
import { SwapRequestModal } from '@/components/SwapRequestModal';
import { Card, CardBody } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Avatar } from '@/components/ui/Avatar';
import { SkillTag } from '@/components/ui/SkillTag';
import { Repeat2, Sparkles, ArrowRight, Check, X, Video } from 'lucide-react';
import type { Match, User } from '@/types';

export function Dashboard() {
  const { data: me } = useMe();
  const { data: suggestions = [], isLoading: sLoad } = useSuggestions();
  const { data: matches = [] } = useMatches();
  const respond = useRespondMatch();
  const [target, setTarget] = useState<User | null>(null);

  const pendingIncoming = matches.filter((m) => m.status === 'pending' && typeof m.receiver !== 'string' && (m.receiver as User)._id === me?._id);
  const activeSwaps = matches.filter((m) => m.status === 'accepted');

  return (
    <div className="container-page py-10">
      {/* Welcome strip */}
      <div className="mb-12 flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
        <div>
          <span className="text-xs font-semibold uppercase tracking-[0.16em] text-brand">Your dashboard</span>
          <h1 className="heading-display mt-2 text-display-lg">
            Hi {me?.name.split(' ')[0] || 'there'},
            <span className="font-serif italic font-normal"> ready to swap?</span>
          </h1>
          <p className="mt-3 text-lg text-ink-muted">Here's what's happening with your skills today.</p>
        </div>
        <div className="flex gap-2">
          <Link to="/browse"><Button variant="outline">Browse all classes</Button></Link>
          <Link to="/profile"><Button variant="secondary">Edit my skills</Button></Link>
        </div>
      </div>

      {/* Empty-state nudge */}
      {me && !me.skillsToTeach.length && (
        <Card className="mb-8 border-brand/30 bg-brand-soft">
          <CardBody className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-brand text-white">
                <Sparkles size={18} />
              </span>
              <div>
                <div className="font-semibold">Add skills to start matching</div>
                <p className="text-sm text-ink-muted">We'll find better swaps once you tell us what you teach and want to learn.</p>
              </div>
            </div>
            <Link to="/profile"><Button variant="secondary" rightIcon={<ArrowRight size={16} />}>Set up profile</Button></Link>
          </CardBody>
        </Card>
      )}

      {/* Incoming requests */}
      {pendingIncoming.length > 0 && (
        <section className="mb-12">
          <h2 className="heading-display mb-5 text-2xl md:text-3xl">
            Swap requests<span className="font-serif italic font-normal"> for you</span>
          </h2>
          <div className="grid gap-3">
            {pendingIncoming.map((m) => <IncomingRow key={m._id} m={m} onAccept={() => respond.mutate({ id: m._id, status: 'accepted' })} onReject={() => respond.mutate({ id: m._id, status: 'rejected' })} />)}
          </div>
        </section>
      )}

      {/* Active swaps */}
      {activeSwaps.length > 0 && (
        <section className="mb-12">
          <h2 className="heading-display mb-5 text-2xl md:text-3xl">
            Active<span className="font-serif italic font-normal"> swaps</span>
          </h2>
          <div className="grid gap-3 md:grid-cols-2">
            {activeSwaps.map((m) => <ActiveSwap key={m._id} m={m} meId={me?._id} />)}
          </div>
        </section>
      )}

      {/* Suggestions */}
      <section>
        <div className="mb-5 flex items-end justify-between">
          <h2 className="heading-display text-2xl md:text-3xl">
            Picked<span className="font-serif italic font-normal"> for you</span>
          </h2>
          <Link to="/browse" className="text-sm font-semibold text-ink hover:underline">See all →</Link>
        </div>
        {sLoad ? (
          <SuggestionsSkeleton />
        ) : suggestions.length === 0 ? (
          <Card><CardBody className="py-12 text-center text-ink-muted">
            No matches yet — add more skills to find your first swap.
          </CardBody></Card>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {suggestions.slice(0, 6).map((u) => (
              <UserCard key={u._id} user={u} onRequest={setTarget} />
            ))}
          </div>
        )}
      </section>

      <SwapRequestModal open={!!target} onClose={() => setTarget(null)} target={target} />
    </div>
  );
}

function IncomingRow({ m, onAccept, onReject }: { m: Match; onAccept: () => void; onReject: () => void }) {
  const sender = m.sender as User;
  return (
    <Card>
      <CardBody className="flex flex-wrap items-center gap-4">
        <Avatar name={sender.name} size="md" />
        <div className="min-w-0 flex-1">
          <div className="font-semibold">{sender.name}</div>
          <div className="mt-1 flex flex-wrap items-center gap-2 text-sm text-ink-muted">
            <SkillTag variant="learn">{m.skillOfferedByReceiver}</SkillTag>
            <Repeat2 size={14} />
            <SkillTag variant="teach">{m.skillOfferedBySender}</SkillTag>
          </div>
        </div>
        <div className="flex gap-2">
          <Button size="sm" variant="outline" leftIcon={<X size={14} />} onClick={onReject}>Decline</Button>
          <Button size="sm" variant="secondary" leftIcon={<Check size={14} />} onClick={onAccept}>Accept</Button>
        </div>
      </CardBody>
    </Card>
  );
}

function ActiveSwap({ m, meId }: { m: Match; meId?: string }) {
  const other = typeof m.sender !== 'string' && (m.sender as User)._id !== meId ? (m.sender as User) : (m.receiver as User);
  return (
    <Card>
      <CardBody className="flex items-center gap-4">
        <Avatar name={other.name} size="md" />
        <div className="flex-1">
          <div className="font-semibold">{other.name}</div>
          <div className="mt-1 flex flex-wrap items-center gap-2">
            <SkillTag variant="learn">{m.skillOfferedByReceiver}</SkillTag>
            <Repeat2 size={14} className="text-ink-muted" />
            <SkillTag variant="teach">{m.skillOfferedBySender}</SkillTag>
          </div>
        </div>
        <div className="flex gap-2">
          <Link to={`/session/${m._id}`}>
            <Button size="sm" variant="secondary" leftIcon={<Video size={14} />}>Start video</Button>
          </Link>
          <Link to="/messages"><Button size="sm" variant="outline">Message</Button></Link>
        </div>
      </CardBody>
    </Card>
  );
}

function SuggestionsSkeleton() {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 6 }).map((_, i) => (
        <Card key={i}>
          <CardBody>
            <div className="flex items-center gap-3">
              <div className="h-14 w-14 animate-pulse rounded-full bg-surface-alt" />
              <div className="flex-1 space-y-2">
                <div className="h-3 w-32 animate-pulse rounded bg-surface-alt" />
                <div className="h-3 w-20 animate-pulse rounded bg-surface-alt" />
              </div>
            </div>
            <div className="mt-5 space-y-2">
              <div className="h-3 w-full animate-pulse rounded bg-surface-alt" />
              <div className="h-3 w-3/4 animate-pulse rounded bg-surface-alt" />
            </div>
          </CardBody>
        </Card>
      ))}
    </div>
  );
}
