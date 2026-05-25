import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { SkillTag } from '@/components/ui/SkillTag';
import { useUpdateSkills } from '@/lib/queries';
import { X, Sparkles } from 'lucide-react';

const SUGGESTIONS = ['JavaScript', 'Python', 'Guitar', 'Spanish', 'French', 'Photography', 'Drawing', 'Cooking', 'Yoga', 'Public speaking', 'Excel', 'Chess'];

export function Onboarding() {
  const [teach, setTeach] = useState<string[]>([]);
  const [learn, setLearn] = useState<string[]>([]);
  const [tInput, setTInput] = useState('');
  const [lInput, setLInput] = useState('');
  const update = useUpdateSkills();
  const navigate = useNavigate();

  function add(list: string[], setList: (v: string[]) => void, value: string) {
    const v = value.trim();
    if (!v || list.includes(v)) return;
    setList([...list, v]);
  }
  function remove(list: string[], setList: (v: string[]) => void, value: string) {
    setList(list.filter((x) => x !== value));
  }

  async function finish() {
    await update.mutateAsync({ skillsToTeach: teach, skillsToLearn: learn });
    navigate('/dashboard');
  }

  return (
    <div className="container-page py-16">
      <div className="mx-auto max-w-2xl">
        <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-brand-soft px-3 py-1 text-xs font-medium text-brand">
          <Sparkles size={14} /> One last step
        </div>
        <h1 className="heading-display text-display-lg">Set up your swap profile</h1>
        <p className="mt-3 text-ink-muted">
          Add a few skills you can teach and what you'd like to learn. You can always change these later.
        </p>

        <div className="mt-10 grid gap-8 md:grid-cols-2">
          <Section
            title="I can teach"
            variant="teach"
            input={tInput}
            setInput={setTInput}
            items={teach}
            onAdd={(v) => { add(teach, setTeach, v); setTInput(''); }}
            onRemove={(v) => remove(teach, setTeach, v)}
          />
          <Section
            title="I want to learn"
            variant="learn"
            input={lInput}
            setInput={setLInput}
            items={learn}
            onAdd={(v) => { add(learn, setLearn, v); setLInput(''); }}
            onRemove={(v) => remove(learn, setLearn, v)}
          />
        </div>

        <div className="mt-10">
          <div className="mb-3 text-xs font-semibold uppercase tracking-wide text-ink-muted">Quick picks</div>
          <div className="flex flex-wrap gap-2">
            {SUGGESTIONS.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => add(teach, setTeach, s)}
                className="rounded-full border border-line bg-white px-3 py-1.5 text-xs font-medium text-ink-muted hover:border-ink hover:text-ink"
              >
                + {s}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-12 flex items-center justify-between">
          <button onClick={() => navigate('/dashboard')} className="text-sm text-ink-muted hover:text-ink">
            Skip for now
          </button>
          <Button size="lg" variant="secondary" onClick={finish} loading={update.isPending} disabled={!teach.length && !learn.length}>
            Continue to dashboard
          </Button>
        </div>
      </div>
    </div>
  );
}

function Section({
  title, variant, input, setInput, items, onAdd, onRemove,
}: {
  title: string;
  variant: 'teach' | 'learn';
  input: string;
  setInput: (v: string) => void;
  items: string[];
  onAdd: (v: string) => void;
  onRemove: (v: string) => void;
}) {
  return (
    <div>
      <h3 className="mb-3 text-sm font-semibold text-ink">{title}</h3>
      <Input
        placeholder="Type a skill and press Enter"
        value={input}
        onChange={(e) => setInput(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            onAdd(input);
          }
        }}
      />
      <div className="mt-3 flex flex-wrap gap-2">
        {items.map((s) => (
          <SkillTag key={s} variant={variant} className="gap-1.5">
            {s}
            <button type="button" onClick={() => onRemove(s)} className="text-ink/60 hover:text-ink">
              <X size={12} />
            </button>
          </SkillTag>
        ))}
        {!items.length && <span className="text-xs text-ink-faint">Nothing added yet</span>}
      </div>
    </div>
  );
}
