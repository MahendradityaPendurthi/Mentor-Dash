import { randomUUID } from 'node:crypto';
import type { Pool, ResultSetHeader, RowDataPacket } from 'mysql2/promise';

export interface Mentee {
  id: string;
  name: string;
  codechef_username: string | null;
  codeforces_username: string | null;
}

export type MenteeInput = Omit<Mentee, 'id'>;

const COLUMNS = 'id, name, codechef_username, codeforces_username';

export function parseMentee(body: unknown): { value: MenteeInput } | { error: string } {
  const input = (body ?? {}) as Record<string, unknown>;
  const name = typeof input.name === 'string' ? input.name.trim() : '';
  if (!name || name.length > 100) return { error: 'Name is required (100 characters at most).' };

  const value: MenteeInput = { name, codechef_username: null, codeforces_username: null };
  for (const [key, label] of [['codechef_username', 'CodeChef'], ['codeforces_username', 'Codeforces']] as const) {
    const raw = input[key] ?? '';
    if (typeof raw !== 'string') return { error: `${label} username is invalid.` };
    const username = raw.trim();
    if (!username) continue;
    if (!/^[A-Za-z0-9_][A-Za-z0-9_.-]{1,39}$/.test(username)) return { error: `${label} username is invalid.` };
    value[key] = username;
  }
  return { value };
}

// Every query is scoped to the mentor, so nobody can reach another mentor's data.
export function menteeStore(pool: Pool) {
  return {
    async list(mentorId: string) {
      const [rows] = await pool.execute<RowDataPacket[]>(
        `SELECT ${COLUMNS} FROM mentees WHERE mentor_id = ? ORDER BY created_at DESC, id`, [mentorId]);
      return rows as Mentee[];
    },
    async get(mentorId: string, id: string) {
      const [rows] = await pool.execute<RowDataPacket[]>(
        `SELECT ${COLUMNS} FROM mentees WHERE mentor_id = ? AND id = ?`, [mentorId, id]);
      return (rows[0] as Mentee | undefined) ?? null;
    },
    async add(mentorId: string, m: MenteeInput): Promise<Mentee> {
      const id = randomUUID();
      await pool.execute(
        'INSERT INTO mentees (id, mentor_id, name, codechef_username, codeforces_username) VALUES (?, ?, ?, ?, ?)',
        [id, mentorId, m.name, m.codechef_username, m.codeforces_username]);
      return { id, ...m };
    },
    async remove(mentorId: string, id: string) {
      const [result] = await pool.execute<ResultSetHeader>(
        'DELETE FROM mentees WHERE mentor_id = ? AND id = ?', [mentorId, id]);
      return result.affectedRows > 0;
    },
  };
}
