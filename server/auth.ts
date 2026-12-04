import { clerkMiddleware, getAuth } from '@clerk/express';

/** Clerk authentication for the API, configured from the environment. */
export function clerkAuth() {
  const publishableKey = process.env.VITE_CLERK_PUBLISHABLE_KEY;
  const secretKey = process.env.CLERK_SECRET_KEY;
  if (!publishableKey || !secretKey) {
    throw new Error('Set VITE_CLERK_PUBLISHABLE_KEY and CLERK_SECRET_KEY.');
  }
  const authorizedParties = process.env.APP_ORIGIN?.split(',').map((o) => o.trim()).filter(Boolean);
  return {
    middleware: clerkMiddleware({
      publishableKey,
      secretKey,
      ...(authorizedParties?.length ? { authorizedParties } : {}),
    }),
    getUserId: (req: Parameters<typeof getAuth>[0]) => getAuth(req).userId ?? null,
  };
}
