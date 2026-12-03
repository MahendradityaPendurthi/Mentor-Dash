import { useRef, useState, type FormEvent } from 'react';
import { Plus, Search, Trash2 } from 'lucide-react';
import MenteeRow from '../components/MenteeRow';
import { ErrorMessage, Spinner } from '../components/ui';
import { useApi, useFetch, type Mentee } from '../lib/api';

const EMPTY = { name: '', codechef_username: '', codeforces_username: '' };
const FIELDS = [
  ['name', 'Name', 100],
  ['codechef_username', 'CodeChef username', 40],
  ['codeforces_username', 'Codeforces username', 40],
] as const;

export default function Mentees() {
  const api = useApi();
  const { data: mentees, error, reload } = useFetch<Mentee[]>('/mentees');
  const [form, setForm] = useState(EMPTY);
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState('');
  const [query, setQuery] = useState('');
  const [removing, setRemoving] = useState<Mentee | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);

  async function run(action: () => Promise<unknown>) {
    setBusy(true);
    setActionError('');
    try {
      await action();
      reload();
      return true;
    } catch (err) {
      setActionError((err as Error).message);
      return false;
    } finally {
      setBusy(false);
    }
  }

  async function add(e: FormEvent) {
    e.preventDefault();
    if (await run(() => api('/mentees', { method: 'POST', body: form }))) setForm(EMPTY);
  }

  async function remove() {
    if (removing) await run(() => api(`/mentees/${removing.id}`, { method: 'DELETE' }));
    dialog.current?.close();
  }

  const needle = query.trim().toLowerCase();
  const visible = mentees?.filter((m) =>
    [m.name, m.codechef_username, m.codeforces_username].some((v) => v?.toLowerCase().includes(needle))
  );

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Mentees</h1>

      <form onSubmit={add} className="card grid items-end gap-4 p-5 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_auto]">
        {FIELDS.map(([key, label, max]) => (
          <label key={key} className="text-sm font-medium text-slate-700">
            {label}
            <input
              className="input font-normal"
              value={form[key]}
              maxLength={max}
              required={key === 'name'}
              autoComplete="off"
              onChange={(e) => setForm({ ...form, [key]: e.target.value })}
            />
          </label>
        ))}
        <button className="btn-primary" disabled={busy}><Plus className="h-4 w-4" /> Add mentee</button>
      </form>

      {actionError && <ErrorMessage message={actionError} />}
      {error && <ErrorMessage message={error} onRetry={reload} />}
      {!mentees && !error && <Spinner />}

      {visible && mentees && (
        <>
          {mentees.length > 0 && (
            <label className="relative block max-w-sm">
              <span className="sr-only">Search mentees</span>
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input type="search" className="input mt-0 pl-9" placeholder="Search mentees" value={query} onChange={(e) => setQuery(e.target.value)} />
            </label>
          )}
          {visible.length ? (
            <ul className="card divide-y divide-slate-100">
              {visible.map((m) => (
                <MenteeRow
                  key={m.id}
                  mentee={m}
                  action={
                    <button
                      aria-label={`Remove ${m.name}`}
                      className="btn px-2 text-slate-500 hover:bg-red-50 hover:text-red-700"
                      onClick={() => {
                        setRemoving(m);
                        dialog.current?.showModal();
                      }}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  }
                />
              ))}
            </ul>
          ) : (
            <p className="card p-8 text-center text-slate-500">
              {mentees.length ? 'No mentees match your search.' : 'No mentees yet. Add your first one above.'}
            </p>
          )}
        </>
      )}

      <dialog ref={dialog} aria-labelledby="remove-title" className="!m-auto w-full max-w-sm rounded-xl p-6 backdrop:bg-slate-900/40">
        <h2 id="remove-title" className="break-words text-lg font-semibold">Remove {removing?.name}?</h2>
        <p className="mt-2 text-sm text-slate-600">They will be removed from your list. This cannot be undone.</p>
        <div className="mt-6 flex justify-end gap-3">
          <button className="btn-secondary" onClick={() => dialog.current?.close()}>Cancel</button>
          <button className="btn-danger" disabled={busy} onClick={remove}>Remove</button>
        </div>
      </dialog>
    </div>
  );
}
