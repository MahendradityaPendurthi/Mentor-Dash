import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { ClerkProvider } from '@clerk/react';
import { BrowserRouter } from 'react-router';
import App from './App.tsx';
import SetupNotice from './components/SetupNotice.tsx';
import './index.css';

const publishableKey = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY;

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {publishableKey ? (
      <ClerkProvider
        publishableKey={publishableKey}
        afterSignOutUrl="/"
        // Hides Clerk's "Development mode" badge. The app still uses development keys.
        appearance={{ options: { unsafe_disableDevelopmentModeWarnings: true } }}
      >
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </ClerkProvider>
    ) : (
      <SetupNotice />
    )}
  </StrictMode>
);
