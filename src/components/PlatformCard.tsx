import { lazy, Suspense } from 'react';
import { format } from 'date-fns';
import { ExternalLink } from 'lucide-react';
import { useFetch, type PlatformStats } from '../lib/api';
import { ErrorMessage, Spinner } from './ui';

const RatingChart = lazy(() => import('./RatingChart'));

export default function PlatformCard({ menteeId, platform, label }: {
  menteeId: string;
  platform: 'codechef' | 'codeforces';
  label: string;
}) {
  const { data, error, loading, reload } = useFetch<PlatformStats>(`/mentees/${menteeId}/stats/${platform}`);
  const tiles: [string, string | number | null][] = data
    ? [
        ['Rating', data.rating],
        ['Highest', data.maxRating],
        [platform === 'codechef' ? 'Stars' : 'Title', data.title],
        ['Contests', data.contests.length],
        ...(platform === 'codechef'
          ? ([['Global rank', data.globalRank], ['Country rank', data.countryRank]] as [string, number | null][])
          : []),
      ]
    : [];

  return (
    <section className="card min-w-0 p-6">
      <div className="mb-5 flex items-center justify-between gap-3">
        <h2 className="text-lg font-semibold">{label}</h2>
        {data && (
          <a href={data.profileUrl} target="_blank" rel="noreferrer" className="inline-flex min-w-0 items-center gap-1 text-sm text-indigo-700 hover:underline">
            <span className="truncate">{data.username}</span> <ExternalLink className="h-3.5 w-3.5 shrink-0" />
          </a>
        )}
      </div>
      {loading && <Spinner />}
      {error && <ErrorMessage message={error} onRetry={reload} />}
      {data && (
        <div className="space-y-6">
          <dl className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            {tiles.map(([name, value]) => (
              <div key={name}>
                <dt className="text-xs text-slate-500">{name}</dt>
                <dd className="text-lg font-semibold capitalize">
                  {typeof value === 'number' ? value.toLocaleString() : value ?? '–'}
                </dd>
              </div>
            ))}
          </dl>
          {data.contests.length === 0 ? (
            <p className="text-sm text-slate-500">No rated contests yet.</p>
          ) : (
            <>
              <div>
                <h3 className="mb-2 text-sm font-medium text-slate-600">Rating over time</h3>
                <Suspense fallback={<Spinner />}>
                  <RatingChart contests={data.contests} label={label} />
                </Suspense>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <caption className="mb-2 text-left font-medium text-slate-600">Recent contests</caption>
                  <thead className="border-b border-slate-200 text-xs text-slate-500">
                    <tr>
                      <th className="py-2 pr-3 font-medium">Contest</th>
                      <th className="px-3 py-2 font-medium">Date</th>
                      <th className="px-3 py-2 text-right font-medium">Rank</th>
                      <th className="py-2 pl-3 text-right font-medium">Rating</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 tabular-nums">
                    {data.contests.slice(-5).reverse().map((c) => (
                      <tr key={`${c.date}-${c.name}`}>
                        <td className="py-2 pr-3">{c.name}</td>
                        <td className="whitespace-nowrap px-3 py-2 text-slate-500">{format(new Date(c.date), 'd MMM yyyy')}</td>
                        <td className="px-3 py-2 text-right">{c.rank?.toLocaleString() ?? '–'}</td>
                        <td className="py-2 pl-3 text-right font-medium">{c.rating}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      )}
    </section>
  );
}
