import { useState } from 'react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Textarea } from '@/components/ui/Input';
import { SkillTag } from '@/components/ui/SkillTag';
import { useMe, useSendMatch } from '@/lib/queries';
import type { User } from '@/types';
import { Repeat2 } from 'lucide-react';

interface Props {
  open: boolean;
  onClose: () => void;
  target: User | null;
}

export function SwapRequestModal({ open, onClose, target }: Props) {
  const { data: me } = useMe();
  const send = useSendMatch();
  const [skillFromThem, setSkillFromThem] = useState<string | null>(null);
  const [skillFromMe, setSkillFromMe] = useState<string | null>(null);
  const [note, setNote] = useState('');

  if (!target || !me) return null;

  async function submit() {
    if (!target || !skillFromThem || !skillFromMe) return;
    await send.mutateAsync({
      receiver: target._id,
      skillOfferedBySender: skillFromMe,
      skillOfferedByReceiver: skillFromThem,
    });
    setSkillFromThem(null);
    setSkillFromMe(null);
    setNote('');
    onClose();
  }

  return (
    <Modal open={open} onClose={onClose} title={`Swap with ${target.name}`} size="lg">
      <div className="space-y-6">
        <div>
          <div className="mb-2 text-sm font-semibold">1. What do you want to learn from them?</div>
          <div className="flex flex-wrap gap-2">
            {target.skillsToTeach.length ? target.skillsToTeach.map((s) => (
              <button
                key={s}
                onClick={() => setSkillFromThem(s)}
                className={`rounded-full border px-3 py-1.5 text-sm transition-colors ${
                  skillFromThem === s ? 'border-ink bg-ink text-white' : 'border-line bg-white text-ink hover:border-ink'
                }`}
              >
                {s}
              </button>
            )) : <p className="text-sm text-ink-muted">They haven't listed skills yet.</p>}
          </div>
        </div>

        <div>
          <div className="mb-2 text-sm font-semibold">2. What will you teach in return?</div>
          <div className="flex flex-wrap gap-2">
            {me.skillsToTeach.length ? me.skillsToTeach.map((s) => (
              <button
                key={s}
                onClick={() => setSkillFromMe(s)}
                className={`rounded-full border px-3 py-1.5 text-sm transition-colors ${
                  skillFromMe === s ? 'border-ink bg-ink text-white' : 'border-line bg-white text-ink hover:border-ink'
                }`}
              >
                {s}
              </button>
            )) : <p className="text-sm text-ink-muted">Add skills to your profile first.</p>}
          </div>
        </div>

        <div>
          <Textarea label="Optional note" value={note} onChange={(e) => setNote(e.target.value)} placeholder="Hi! I'd love to swap…" />
        </div>

        {skillFromThem && skillFromMe && (
          <div className="rounded-xl bg-surface-alt p-4">
            <div className="text-xs font-semibold uppercase tracking-wide text-ink-muted">Summary</div>
            <div className="mt-2 flex items-center gap-3 text-sm">
              <SkillTag variant="learn">{skillFromThem}</SkillTag>
              <Repeat2 size={16} className="text-ink-muted" />
              <SkillTag variant="teach">{skillFromMe}</SkillTag>
            </div>
          </div>
        )}

        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button variant="secondary" onClick={submit} loading={send.isPending} disabled={!skillFromThem || !skillFromMe}>
            Send request
          </Button>
        </div>
      </div>
    </Modal>
  );
}
