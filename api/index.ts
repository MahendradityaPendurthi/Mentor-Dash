// Vercel serverless entry: every /api/* request is routed here (see vercel.json).
import { createApp } from '../server/app.ts';
import { clerkAuth } from '../server/auth.ts';
import { createPool } from '../server/db.ts';

export default createApp(createPool(), clerkAuth());
