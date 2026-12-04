import { clerkMiddleware, getAuth } from '@clerk/express';
import { createApp } from './app.ts';
import { createPool } from './db.ts';

const publishableKey = process.env.VITE_CLERK_PUBLISHABLE_KEY;
const secretKey = process.env.CLERK_SECRET_KEY;
if (!publishableKey || !secretKey) {
  console.error('API not started: set VITE_CLERK_PUBLISHABLE_KEY and CLERK_SECRET_KEY in .env.local.');
  process.exit(1);
}

const pool = createPool();
try {
  await pool.query('SELECT 1 FROM mentees LIMIT 1');
} catch (err) {
  console.error('API not started: cannot use the MySQL database. Start MySQL, check DB_* in .env.local, then run "npm run db:setup".');
  console.error((err as Error).message || err);
  process.exit(1);
}

const authorizedParties = process.env.APP_ORIGIN?.split(',').map((o) => o.trim()).filter(Boolean);
const app = createApp(pool, {
  middleware: clerkMiddleware({
    publishableKey,
    secretKey,
    ...(authorizedParties?.length ? { authorizedParties } : {}),
  }),
  getUserId: (req) => getAuth(req).userId ?? null,
});

const port = Number(process.env.API_PORT || 4000);
app.listen(port, (err?: Error) => {
  if (err) throw err;
  console.log(`API listening on http://127.0.0.1:${port}`);
});
