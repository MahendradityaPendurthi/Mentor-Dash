export default function SetupNotice() {
  return (
    <div className="flex min-h-screen items-center justify-center p-6">
      <div className="card max-w-lg p-8">
        <h1 className="text-xl font-semibold">Finish setting up MentorDash</h1>
        <p className="mt-3 text-slate-600">
          Login needs a Clerk application. Add <code>VITE_CLERK_PUBLISHABLE_KEY</code> and{' '}
          <code>CLERK_SECRET_KEY</code> to <code>.env.local</code>, then restart the server.
          The README has the full steps.
        </p>
      </div>
    </div>
  );
}
