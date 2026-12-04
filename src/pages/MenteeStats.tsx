import { ArrowLeft } from 'lucide-react';
import { Link, useParams } from 'react-router';
import PlatformCard from '../components/PlatformCard';
import { ErrorMessage, Spinner } from '../components/ui';
import { useFetch, type Mentee } from '../lib/api';

export default function MenteeStats() {
  const { id = '' } = useParams();
  const { data: mentee, error, reload } = useFetch<Mentee>(`/mentees/${encodeURIComponent(id)}`);

  return (
    <div className="space-y-6">
      <Link to="/mentees" className="inline-flex items-center gap-1 text-sm text-slate-600 hover:text-slate-900">
        <ArrowLeft className="h-4 w-4" /> All mentees
      </Link>
      {error ? (
        <ErrorMessage message={error} onRetry={reload} />
      ) : !mentee ? (
        <Spinner />
      ) : (
        <>
          <h1 className="break-words text-2xl font-semibold">{mentee.name}</h1>
          <div className="grid items-start gap-6 lg:grid-cols-2">
            {mentee.codechef_username && <PlatformCard menteeId={mentee.id} platform="codechef" label="CodeChef" />}
            {mentee.codeforces_username && <PlatformCard menteeId={mentee.id} platform="codeforces" label="Codeforces" />}
          </div>
          {!mentee.codechef_username && !mentee.codeforces_username && (
            <p className="card p-8 text-center text-slate-500">This mentee has no CodeChef or Codeforces username.</p>
          )}
        </>
      )}
    </div>
  );
}
