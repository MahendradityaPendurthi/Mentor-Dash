// Needs a MySQL server: set DB_* to a disposable database and run "npm run db:setup" first.
import assert from 'node:assert/strict';
import type { AddressInfo } from 'node:net';
import { after, before, test } from 'node:test';
import type { Server } from 'node:http';
import { createApp } from '../app.ts';
import { createPool } from '../db.ts';

const pool = createPool();
let server: Server;
let base: string;

// Stands in for Clerk, in tests only.
const app = createApp(pool, {
  middleware: (_req, _res, next) => next(),
  getUserId: (req) => req.get('x-test-user') ?? null,
});

const call = (path: string, user?: string, init: RequestInit = {}) =>
  fetch(base + path, {
    ...init,
    headers: { 'Content-Type': 'application/json', ...(user ? { 'x-test-user': user } : {}) },
  });
const post = (user: string, body: unknown) =>
  call('/mentees', user, { method: 'POST', body: JSON.stringify(body) });

before(async () => {
  server = app.listen(0);
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}/api`;
});
after(async () => {
  await pool.execute("DELETE FROM mentees WHERE mentor_id LIKE 'test\\_%'");
  await pool.end();
  server.close();
});

test('rejects unauthenticated requests', async () => {
  assert.equal((await call('/mentees')).status, 401);
});

test('validates input', async () => {
  for (const body of [{}, { name: '  ' }, { name: 'A', codechef_username: '../admin' }, { name: 'A', codeforces_username: 5 }]) {
    assert.equal((await post('test_a', body)).status, 400);
  }
  assert.equal((await call('/mentees', 'test_a', { method: 'POST', body: '{bad' })).status, 400);
});

test('mentors only reach their own mentees', async () => {
  const created = await post('test_a', { name: " Zoë O'Neil ", codechef_username: 'zoe_1', codeforces_username: '' });
  assert.equal(created.status, 201);
  const mentee = await created.json();
  assert.equal(mentee.name, "Zoë O'Neil");
  assert.equal(mentee.codeforces_username, null);

  assert.deepEqual(await (await call('/mentees', 'test_b')).json(), []);
  for (const suffix of ['', '/stats/codechef']) {
    assert.equal((await call(`/mentees/${mentee.id}${suffix}`, 'test_b')).status, 404);
  }
  assert.equal((await call(`/mentees/${mentee.id}`, 'test_b', { method: 'DELETE' })).status, 404);

  assert.deepEqual(await (await call(`/mentees/${mentee.id}`, 'test_a')).json(), mentee);
  assert.equal((await call(`/mentees/${mentee.id}/stats/codeforces`, 'test_a')).status, 404);
  assert.equal((await call(`/mentees/${mentee.id}`, 'test_a', { method: 'DELETE' })).status, 204);
  assert.equal((await call(`/mentees/${mentee.id}`, 'test_a')).status, 404);
});
