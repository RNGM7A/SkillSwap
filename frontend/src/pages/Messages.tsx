import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Avatar } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Send, Loader2, Video, MessageSquareOff } from 'lucide-react';
import { cn } from '@/lib/cn';
import { useConversations, useMe, useMessages, useSendMessage } from '@/lib/queries';
import { formatDistanceToNow } from 'date-fns';
import type { Conversation, Message } from '@/types';

export function Messages() {
  const { data: me } = useMe();
  const { data: conversations = [], isLoading: convLoading } = useConversations();
  const [activeId, setActiveId] = useState<string | null>(null);

  // Auto-select first conversation
  useEffect(() => {
    if (!activeId && conversations.length) setActiveId(conversations[0].matchId);
  }, [conversations, activeId]);

  const active = conversations.find((c) => c.matchId === activeId) ?? null;

  return (
    <div className="container-page py-6">
      <div className="grid h-[calc(100vh-9rem)] grid-cols-1 gap-0 overflow-hidden rounded-2xl border border-line bg-white md:grid-cols-[320px_1fr]">

        {/* ── Conversation list ── */}
        <aside className="flex flex-col border-r border-line">
          <div className="border-b border-line px-4 py-4">
            <h2 className="text-lg font-semibold">Messages</h2>
            <p className="text-xs text-ink-muted">Your active swaps</p>
          </div>

          {convLoading ? (
            <div className="flex flex-1 items-center justify-center">
              <Loader2 size={20} className="animate-spin text-ink-muted" />
            </div>
          ) : conversations.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-2 px-6 text-center">
              <MessageSquareOff size={28} className="text-ink-muted/40" />
              <p className="text-sm text-ink-muted">No conversations yet.<br />Accept a swap to start chatting.</p>
            </div>
          ) : (
            <ul className="flex-1 overflow-y-auto">
              {conversations.map((c) => (
                <ConvRow
                  key={c.matchId}
                  conv={c}
                  active={activeId === c.matchId}
                  onSelect={() => setActiveId(c.matchId)}
                />
              ))}
            </ul>
          )}
        </aside>

        {/* ── Thread ── */}
        {active && me ? (
          <Thread conv={active} meId={me._id} />
        ) : (
          <div className="flex flex-1 flex-col items-center justify-center gap-2 text-center text-ink-muted">
            <MessageSquareOff size={32} className="opacity-30" />
            <p className="text-sm">Select a conversation</p>
          </div>
        )}
      </div>
    </div>
  );
}

/* ─────────────── Conversation row ─────────────── */
function ConvRow({ conv, active, onSelect }: { conv: Conversation; active: boolean; onSelect: () => void }) {
  return (
    <li>
      <button
        onClick={onSelect}
        className={cn(
          'flex w-full items-center gap-3 border-b border-line/70 px-4 py-3 text-left transition-colors',
          active ? 'bg-brand-tint' : 'hover:bg-surface-alt/60',
        )}
      >
        <Avatar name={conv.other.name} size="md" />
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between">
            <span className="truncate font-semibold">{conv.other.name}</span>
            {conv.lastMessage && (
              <span className="ml-2 shrink-0 text-[11px] text-ink-muted">
                {formatDistanceToNow(new Date(conv.lastMessage.createdAt), { addSuffix: false })}
              </span>
            )}
          </div>
          <div className="flex items-center justify-between">
            <span className="truncate text-sm text-ink-muted">
              {conv.lastMessage ? conv.lastMessage.text : 'No messages yet — say hi!'}
            </span>
            {conv.unread > 0 && (
              <span className="ml-2 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-brand px-1.5 text-[11px] font-semibold text-white">
                {conv.unread}
              </span>
            )}
          </div>
        </div>
      </button>
    </li>
  );
}

/* ─────────────── Thread pane ─────────────── */
function Thread({ conv, meId }: { conv: Conversation; meId: string }) {
  const { data: messages = [], isLoading } = useMessages(conv.matchId);
  const send = useSendMessage();
  const [draft, setDraft] = useState('');
  const bottomRef = useRef<HTMLDivElement>(null);

  // Scroll to bottom when messages arrive
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    const text = draft.trim();
    if (!text || send.isPending) return;
    setDraft('');
    await send.mutateAsync({ matchId: conv.matchId, text });
  }

  return (
    <section className="flex min-h-0 flex-col">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-line px-5 py-3">
        <Link
          to={`/u/${conv.other._id}`}
          className="group flex min-w-0 items-center gap-3 rounded-lg p-1 -m-1 transition-colors hover:bg-surface-alt"
        >
          <Avatar name={conv.other.name} size="md" />
          <div className="min-w-0">
            <div className="truncate font-semibold group-hover:underline">{conv.other.name}</div>
            <div className="truncate text-xs text-ink-muted">
              {conv.skillOfferedBySender} ↔ {conv.skillOfferedByReceiver}
            </div>
          </div>
        </Link>
        <Link to={`/session/${conv.matchId}`}>
          <Button variant="outline" size="sm" leftIcon={<Video size={14} />}>
            Start video
          </Button>
        </Link>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto bg-surface-alt/60 px-5 py-4">
        {isLoading ? (
          <div className="flex h-full items-center justify-center">
            <Loader2 size={20} className="animate-spin text-ink-muted" />
          </div>
        ) : messages.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center gap-2 text-center">
            <p className="text-sm text-ink-muted">No messages yet.<br />Start the conversation!</p>
          </div>
        ) : (
          <>
            {messages.map((m) => (
              <Bubble key={m._id} message={m} mine={m.sender._id === meId} />
            ))}
            <div ref={bottomRef} />
          </>
        )}
      </div>

      {/* Composer */}
      <form
        className="flex items-center gap-2 border-t border-line bg-white p-3"
        onSubmit={handleSend}
      >
        <Input
          className="h-10 flex-1"
          placeholder={`Message ${conv.other.name.split(' ')[0]}…`}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) handleSend(e as unknown as React.FormEvent); }}
        />
        <Button
          type="submit"
          variant="secondary"
          size="sm"
          rightIcon={send.isPending ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />}
          disabled={!draft.trim() || send.isPending}
        >
          Send
        </Button>
      </form>
    </section>
  );
}

/* ─────────────── Message bubble ─────────────── */
function Bubble({ message, mine }: { message: Message; mine: boolean }) {
  return (
    <div className={cn('mb-3 flex', mine ? 'justify-end' : 'justify-start')}>
      {!mine && (
        <Link to={`/u/${message.sender._id}`} className="mr-2 mt-1 shrink-0 self-end" aria-label={`View ${message.sender.name}'s profile`}>
          <Avatar name={message.sender.name} size="sm" />
        </Link>
      )}
      <div
        className={cn(
          'max-w-[72%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed shadow-card',
          mine ? 'rounded-br-sm bg-brand text-white' : 'rounded-bl-sm bg-white text-ink',
        )}
      >
        <div>{message.text}</div>
        <div className={cn('mt-1 text-[10px]', mine ? 'text-white/60' : 'text-ink-muted')}>
          {formatDistanceToNow(new Date(message.createdAt), { addSuffix: true })}
        </div>
      </div>
    </div>
  );
}
