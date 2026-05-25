import { Link } from 'react-router-dom';
import { Card, CardBody } from '@/components/ui/Card';
import { Avatar } from '@/components/ui/Avatar';
import { SkillTag } from '@/components/ui/SkillTag';
import { StarRating } from '@/components/ui/StarRating';
import { Button } from '@/components/ui/Button';
import { ArrowRight } from 'lucide-react';
import type { User } from '@/types';

interface Props {
  user: User;
  onRequest?: (user: User) => void;
}

export function UserCard({ user, onRequest }: Props) {
  return (
    <Card>
      <CardBody>
        <div className="flex items-center gap-3">
          <Avatar name={user.name} size="lg" />
          <div className="min-w-0">
            <Link to={`/u/${user._id}`} className="block truncate font-semibold hover:underline">{user.name}</Link>
            <StarRating value={user.rating || 0} size={13} showNumber />
            {!!user.reviewCount && <span className="ml-1 text-xs text-ink-muted">({user.reviewCount})</span>}
          </div>
        </div>

        {user.bio && <p className="mt-4 line-clamp-2 text-sm text-ink-muted">{user.bio}</p>}

        <div className="mt-4">
          <div className="text-[11px] font-semibold uppercase tracking-wide text-ink-muted">Teaches</div>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {user.skillsToTeach.slice(0, 4).map((s) => (
              <SkillTag key={s} variant="teach">{s}</SkillTag>
            ))}
            {!user.skillsToTeach.length && <span className="text-xs text-ink-faint">—</span>}
          </div>
        </div>

        <div className="mt-3">
          <div className="text-[11px] font-semibold uppercase tracking-wide text-ink-muted">Wants</div>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {user.skillsToLearn.slice(0, 4).map((s) => (
              <SkillTag key={s} variant="learn">{s}</SkillTag>
            ))}
            {!user.skillsToLearn.length && <span className="text-xs text-ink-faint">—</span>}
          </div>
        </div>

        <div className="mt-5 flex items-center gap-2">
          {onRequest && (
            <Button variant="secondary" size="sm" onClick={() => onRequest(user)}>
              Request swap
            </Button>
          )}
          <Link to={`/u/${user._id}`}>
            <Button variant="outline" size="sm" rightIcon={<ArrowRight size={14} />}>View</Button>
          </Link>
        </div>
      </CardBody>
    </Card>
  );
}
