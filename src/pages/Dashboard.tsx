import { Link } from 'react-router';
import MenteeRow from '../components/MenteeRow';
import { ErrorMessage, Spinner } from '../components/ui';
import { useFetch, type Mentee } from '../lib/api';

export default function Dashboard() {
  const { data: mentees, error, reload } = useFetch<Mentee[]>('/mentees');
  if (error) return <ErrorMessage message={error} onRetry={reload} />;
  if (!mentees) return <Spinner />;

  const tiles: [string, number][] = [
    ['Mentees', mentees.length],
    ['With CodeChef', mentees.filter((m) => m.codechef_username).length],
    ['With Codeforces', mentees.filter((m) => m.codeforces_username).length],
  ];
  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-semibold">Dashboard</h1>
      <dl className="grid gap-4 sm:grid-cols-3">
        {tiles.map(([label, value]) => (
          <div key={label} className="card p-5">
            <dt className="text-sm text-slate-500">{label}</dt>
            <dd className="mt-1 text-3xl font-semibold">{value}</dd>
          </div>
        ))}
      </dl>
      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-semibold">Recently added</h2>
          <Link to="/mentees" className="text-sm font-medium text-indigo-700 hover:underline">Manage mentees</Link>
        </div>
        {mentees.length ? (
          <ul className="card divide-y divide-slate-100">
            {mentees.slice(0, 5).map((m) => <MenteeRow key={m.id} mentee={m} />)}
          </ul>
        ) : (
          <div className="card p-10 text-center">
            <p className="mb-4 text-slate-500">You have no mentees yet.</p>
            <Link to="/mentees" className="btn-primary">Add your first mentee</Link>
          </div>
        )}
      </section>
    </div>
  );
}
