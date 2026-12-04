import type { ReactNode } from 'react';
import { Link } from 'react-router';
import type { Mentee } from '../lib/api';
import { Avatar } from './ui';

export default function MenteeRow({ mentee, action }: { mentee: Mentee; action?: ReactNode }) {
  const profiles = [
    mentee.codechef_username && `CodeChef: ${mentee.codechef_username}`,
    mentee.codeforces_username && `Codeforces: ${mentee.codeforces_username}`,
  ].filter(Boolean);
  return (
    <li className="flex items-center gap-4 px-5 py-4">
      <Avatar name={mentee.name} />
      <div className="min-w-0 flex-1">
        <p className="truncate font-medium">{mentee.name}</p>
        <p className="truncate text-sm text-slate-500">{profiles.join(' · ') || 'No profiles linked'}</p>
      </div>
      <Link to={`/mentee/${mentee.id}`} aria-label={`View stats for ${mentee.name}`} className="btn-secondary">
        Stats
      </Link>
      {action}
    </li>
  );
}
