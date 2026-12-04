import { SignIn, useAuth, UserButton } from '@clerk/react';
import { TrendingUp } from 'lucide-react';
import { Link, Navigate, NavLink, Route, Routes } from 'react-router';
import Footer from './components/Footer';
import { Spinner } from './components/ui';
import Dashboard from './pages/Dashboard';
import Mentees from './pages/Mentees';
import MenteeStats from './pages/MenteeStats';

function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2 text-lg font-semibold">
      <span className="rounded-lg bg-indigo-600 p-1.5 text-white"><TrendingUp className="h-4 w-4" /></span>
      <span className={compact ? 'hidden sm:inline' : ''}>MentorDash</span>
    </span>
  );
}

const navClass = ({ isActive }: { isActive: boolean }) =>
  `rounded-lg px-3 py-2 text-sm font-medium ${
    isActive ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-100'
  }`;

export default function App() {
  const { isLoaded, isSignedIn } = useAuth();

  if (!isLoaded) return <Spinner />;
  if (!isSignedIn) {
    return (
      <div className="flex min-h-screen flex-col">
        <div className="flex flex-1 flex-col items-center justify-center gap-6 p-6">
          <Brand />
          <p className="text-center text-slate-600">Track your mentees' CodeChef and Codeforces progress.</p>
          <SignIn routing="hash" withSignUp />
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-6 px-4 sm:px-6">
          <Link to="/dashboard" aria-label="MentorDash home"><Brand compact /></Link>
          <nav className="flex flex-1 gap-1">
            <NavLink to="/dashboard" className={navClass}>Dashboard</NavLink>
            <NavLink to="/mentees" className={navClass}>Mentees</NavLink>
          </nav>
          <UserButton />
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">
        <Routes>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/mentees" element={<Mentees />} />
          <Route path="/mentee/:id" element={<MenteeStats />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}
