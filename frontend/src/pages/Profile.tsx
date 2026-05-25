import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Card, CardBody } from '@/components/ui/Card';
import { Avatar } from '@/components/ui/Avatar';
import { SkillTag } from '@/components/ui/SkillTag';
import { StarRating } from '@/components/ui/StarRating';
import { Button } from '@/components/ui/Button';
import { Input, Textarea } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { SwapRequestModal } from '@/components/SwapRequestModal';
import { useCreateReview, useMe, useReviews, useUpdateProfile, useUser } from '@/lib/queries';
import { Edit3, MessageSquare, Repeat2, X, Plus, Pencil } from 'lucide-react';
import type { User, Review } from '@/types';
import { formatDistanceToNow } from 'date-fns';

export function Profile() {
  const { id } = useParams<{ id?: string }>();
  const { data: me } = useMe();
  const isOwn = !id || id === me?._id;
  const { data: otherUser } = useUser(isOwn ? undefined : id);
  const user = isOwn ? me : otherUser;
  const { data: reviews = [] } = useReviews(user?._id);
  const [editing, setEditing] = useState(false);
  const [requesting, setRequesting] = useState(false);
  const [reviewing, setReviewing] = useState(false);

  if (!user) {
    return <div className="container-page py-20 text-center text-ink-muted">Loading…</div>;
  }

  return (
    <div>
      {/* Cover */}
      <div className="relative h-36 bg-gradient-to-br from-brand via-brand to-teal sm:h-44">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_30%,rgba(255,255,255,0.25),transparent_55%)]" />
      </div>

      <div className="container-page pb-16">
        {/* Avatar protrudes from the cover (relative + z-10 so it stacks ABOVE the positioned cover) */}
        <div className="relative z-10 -mt-12 sm:-mt-14">
          <div className="inline-block rounded-full bg-white p-1 shadow-card">
            <Avatar name={user.name} size="xl" />
          </div>
        </div>

        {/* Name + meta + actions (cleanly BELOW the cover, so nothing clips) */}
        <div className="mt-4 flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div className="min-w-0">
            <h1 className="heading-display text-3xl leading-tight md:text-4xl">
              {user.name}
            </h1>
            <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-ink-muted">
              <StarRating value={user.rating || 0} size={14} showNumber />
              <span aria-hidden>·</span>
              <span>{user.reviewCount || 0} {user.reviewCount === 1 ? 'review' : 'reviews'}</span>
              {!!user.skillsToTeach?.length && (
                <>
                  <span aria-hidden>·</span>
                  <span>Teaches {user.skillsToTeach.length} skill{user.skillsToTeach.length === 1 ? '' : 's'}</span>
                </>
              )}
            </div>
          </div>

          <div className="flex flex-wrap gap-2 md:shrink-0">
            {isOwn ? (
              <Button leftIcon={<Edit3 size={16} />} onClick={() => setEditing(true)}>Edit profile</Button>
            ) : (
              <>
                <Button variant="outline" leftIcon={<MessageSquare size={16} />}>Message</Button>
                <Button variant="secondary" leftIcon={<Repeat2 size={16} />} onClick={() => setRequesting(true)}>
                  Request swap
                </Button>
              </>
            )}
          </div>
        </div>

        {/* Bio */}
        <Card className="mt-8">
          <CardBody>
            <h3 className="text-sm font-semibold uppercase tracking-wide text-ink-muted">About</h3>
            {user.bio ? (
              <p className="mt-2 whitespace-pre-line leading-relaxed text-ink">{user.bio}</p>
            ) : isOwn ? (
              <p className="mt-2 text-sm text-ink-faint">
                Tell people about yourself. Click <span className="font-semibold text-ink">Edit profile</span> to add a bio.
              </p>
            ) : (
              <p className="mt-2 text-sm text-ink-faint">No bio yet.</p>
            )}
          </CardBody>
        </Card>

        {/* Skills */}
        <div className="mt-6 grid gap-5 md:grid-cols-2">
          <SkillSection title="Skills I teach" items={user.skillsToTeach} variant="teach" />
          <SkillSection title="Skills I want to learn" items={user.skillsToLearn} variant="learn" />
        </div>

        {/* Reviews */}
        <section className="mt-10">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-xl font-bold">Reviews</h2>
            {!isOwn && (
              <Button variant="outline" size="sm" leftIcon={<Pencil size={14} />} onClick={() => setReviewing(true)}>
                Leave a review
              </Button>
            )}
          </div>
          {reviews.length === 0 ? (
            <Card><CardBody className="py-10 text-center text-ink-muted">No reviews yet.</CardBody></Card>
          ) : (
            <div className="space-y-3">
              {reviews.map((r) => <ReviewItem key={r._id} r={r} />)}
            </div>
          )}
        </section>
      </div>

      {isOwn && <EditProfileModal open={editing} onClose={() => setEditing(false)} user={user} />}
      {!isOwn && <SwapRequestModal open={requesting} onClose={() => setRequesting(false)} target={user} />}
      {!isOwn && <LeaveReviewModal open={reviewing} onClose={() => setReviewing(false)} targetId={user._id} />}
    </div>
  );
}

function SkillSection({ title, items, variant }: { title: string; items: string[]; variant: 'teach' | 'learn' }) {
  return (
    <Card>
      <CardBody>
        <h3 className="text-sm font-semibold uppercase tracking-wide text-ink-muted">{title}</h3>
        <div className="mt-3 flex flex-wrap gap-2">
          {items.length ? items.map((s) => (
            <SkillTag key={s} variant={variant}>{s}</SkillTag>
          )) : <span className="text-sm text-ink-faint">No skills added yet.</span>}
        </div>
      </CardBody>
    </Card>
  );
}

function ReviewItem({ r }: { r: Review }) {
  const reviewer = typeof r.reviewer === 'string' ? null : r.reviewer;
  return (
    <Card>
      <CardBody>
        <div className="flex items-start gap-3">
          {reviewer ? <Avatar name={reviewer.name} size="sm" /> : <div className="h-8 w-8 rounded-full bg-surface-alt" />}
          <div className="flex-1">
            <div className="flex items-center justify-between">
              <div className="font-semibold">{reviewer?.name ?? 'Member'}</div>
              <span className="text-xs text-ink-muted">{formatDistanceToNow(new Date(r.createdAt), { addSuffix: true })}</span>
            </div>
            <StarRating value={r.rating} size={13} />
            {r.comment && <p className="mt-2 text-sm text-ink">{r.comment}</p>}
          </div>
        </div>
      </CardBody>
    </Card>
  );
}

/* ───────────── Edit profile (name + bio + skills) ───────────── */
function EditProfileModal({ open, onClose, user }: { open: boolean; onClose: () => void; user: User }) {
  const update = useUpdateProfile();
  const [name, setName]   = useState(user.name);
  const [bio,  setBio]    = useState(user.bio ?? '');
  const [teach, setTeach] = useState<string[]>(user.skillsToTeach);
  const [learn, setLearn] = useState<string[]>(user.skillsToLearn);
  const [tIn, setTIn] = useState('');
  const [lIn, setLIn] = useState('');

  useEffect(() => {
    if (!open) return;
    setName(user.name);
    setBio(user.bio ?? '');
    setTeach(user.skillsToTeach);
    setLearn(user.skillsToLearn);
  }, [open, user]);

  function add(list: string[], setList: (v: string[]) => void, v: string) {
    const x = v.trim();
    if (!x || list.some((y) => y.toLowerCase() === x.toLowerCase())) return;
    setList([...list, x]);
  }
  function rem(list: string[], setList: (v: string[]) => void, v: string) {
    setList(list.filter((y) => y !== v));
  }

  async function save() {
    await update.mutateAsync({
      name: name.trim(),
      bio: bio.trim(),
      skillsToTeach: teach,
      skillsToLearn: learn,
    });
    onClose();
  }

  return (
    <Modal open={open} onClose={onClose} title="Edit your profile" size="lg">
      <div className="space-y-6">
        <Input label="Name" value={name} onChange={(e) => setName(e.target.value)} maxLength={80} />
        <Textarea
          label="Bio"
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          placeholder="A few sentences about who you are and what you love to teach."
          rows={4}
          maxLength={500}
        />
        <EditSkillField
          title="I can teach"
          variant="teach"
          items={teach}
          input={tIn}
          setInput={setTIn}
          onAdd={(v) => { add(teach, setTeach, v); setTIn(''); }}
          onRemove={(v) => rem(teach, setTeach, v)}
        />
        <EditSkillField
          title="I want to learn"
          variant="learn"
          items={learn}
          input={lIn}
          setInput={setLIn}
          onAdd={(v) => { add(learn, setLearn, v); setLIn(''); }}
          onRemove={(v) => rem(learn, setLearn, v)}
        />
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button variant="secondary" onClick={save} loading={update.isPending} disabled={!name.trim()}>
            Save changes
          </Button>
        </div>
      </div>
    </Modal>
  );
}

function EditSkillField({ title, variant, items, input, setInput, onAdd, onRemove }: {
  title: string; variant: 'teach' | 'learn'; items: string[]; input: string;
  setInput: (v: string) => void; onAdd: (v: string) => void; onRemove: (v: string) => void;
}) {
  return (
    <div>
      <div className="mb-2 text-sm font-semibold">{title}</div>
      <div className="flex gap-2">
        <Input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Add a skill"
          onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); onAdd(input); } }}
        />
        <Button variant="outline" leftIcon={<Plus size={14} />} onClick={() => onAdd(input)}>Add</Button>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {items.map((s) => (
          <SkillTag key={s} variant={variant} className="gap-1.5">
            {s}<button onClick={() => onRemove(s)} aria-label={`Remove ${s}`}><X size={12} /></button>
          </SkillTag>
        ))}
      </div>
    </div>
  );
}

/* ───────────── Leave a review ───────────── */
function LeaveReviewModal({ open, onClose, targetId }: { open: boolean; onClose: () => void; targetId: string }) {
  const create = useCreateReview();
  const [rating, setRating]   = useState(5);
  const [comment, setComment] = useState('');
  const [error, setError]     = useState<string | null>(null);

  async function submit() {
    setError(null);
    try {
      await create.mutateAsync({ reviewed: targetId, rating, comment });
      setComment('');
      setRating(5);
      onClose();
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message
        ?? 'Could not submit review';
      setError(msg);
    }
  }

  return (
    <Modal open={open} onClose={onClose} title="Leave a review" size="md">
      <div className="space-y-4">
        <div>
          <div className="mb-2 text-sm font-semibold">Your rating</div>
          <StarRating value={rating} size={28} onChange={setRating} />
        </div>
        <Textarea
          label="Comment (optional)"
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="How was the swap?"
        />
        {error && (
          <div className="rounded-lg bg-danger/10 px-3 py-2 text-sm text-danger">{error}</div>
        )}
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button variant="secondary" onClick={submit} loading={create.isPending}>Submit review</Button>
        </div>
      </div>
    </Modal>
  );
}
