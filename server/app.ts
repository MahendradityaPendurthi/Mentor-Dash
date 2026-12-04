import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import express from 'express';
import type { NextFunction, Request, RequestHandler, Response } from 'express';
import type { Pool } from 'mysql2/promise';
import { menteeStore, parseMentee } from './mentees.ts';
import { getStats, StatsError } from './stats.ts';

interface Auth {
  middleware: RequestHandler;
  getUserId: (req: Request) => string | null;
}

export function createApp(pool: Pool, auth: Auth) {
  const app = express();
  const store = menteeStore(pool);
  app.disable('x-powered-by');

  const api = express.Router();
  api.use(auth.middleware);
  api.use((req, res, next) => {
    const userId = auth.getUserId(req);
    if (!userId) {
      res.status(401).json({ error: 'Please sign in.' });
      return;
    }
    res.locals.mentorId = userId;
    next();
  });
  api.use(express.json({ limit: '10kb' }));

  api.get('/mentees', async (_req, res) => {
    res.json(await store.list(res.locals.mentorId));
  });

  api.post('/mentees', async (req, res) => {
    const parsed = parseMentee(req.body);
    if ('error' in parsed) {
      res.status(400).json({ error: parsed.error });
      return;
    }
    res.status(201).json(await store.add(res.locals.mentorId, parsed.value));
  });

  api.get('/mentees/:id', async (req, res) => {
    const mentee = await store.get(res.locals.mentorId, req.params.id);
    if (mentee) res.json(mentee);
    else res.status(404).json({ error: 'Mentee not found.' });
  });

  api.delete('/mentees/:id', async (req, res) => {
    if (await store.remove(res.locals.mentorId, req.params.id)) res.status(204).end();
    else res.status(404).json({ error: 'Mentee not found.' });
  });

  api.get('/mentees/:id/stats/:platform', async (req, res) => {
    const { id, platform } = req.params;
    if (platform !== 'codechef' && platform !== 'codeforces') {
      res.status(404).json({ error: 'Unknown platform.' });
      return;
    }
    const mentee = await store.get(res.locals.mentorId, id);
    const username = mentee?.[`${platform}_username`];
    if (!username) {
      res.status(404).json({ error: 'No username is set for this platform.' });
      return;
    }
    res.json(await getStats(platform, username));
  });

  api.use((_req, res) => {
    res.status(404).json({ error: 'Not found.' });
  });
  app.use('/api', api);

  // In production this server also serves the built frontend.
  const dist = fileURLToPath(new URL('../dist', import.meta.url));
  if (existsSync(dist)) {
    app.use(express.static(dist));
    app.get('/{*path}', (_req, res) => res.sendFile('index.html', { root: dist }));
  }

  app.use((err: Error & { status?: number }, _req: Request, res: Response, next: NextFunction) => {
    if (res.headersSent) return next(err);
    if (err instanceof StatsError) {
      res.status(502).json({ error: err.message });
    } else if (err.status && err.status >= 400 && err.status < 500) {
      res.status(err.status).json({ error: 'Invalid request.' });
    } else {
      console.error(err);
      res.status(500).json({ error: 'Something went wrong on the server.' });
    }
  });
  return app;
}
