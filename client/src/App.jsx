import { lazy, Suspense, use, useEffect, useState, useTransition } from 'react';
import { api } from './api.js';
import ErrorBoundary from './components/ErrorBoundary.jsx';
import Spinner from './components/Spinner.jsx';

// Pages are downloaded only when first needed.
const LoginPage = lazy(() => import('./pages/LoginPage.jsx'));
const Dashboard = lazy(() => import('./pages/Dashboard.jsx'));

// Created outside render so every render reads the same promise.
const initialSession = api.session();

export default function App() {
  const [session, setSession] = useState(initialSession);
  const [, startTransition] = useTransition();

  const setUser = (user) => startTransition(() => setSession(Promise.resolve(user)));

  useEffect(() => {
    const expire = () => startTransition(() => setSession(Promise.resolve(null)));
    window.addEventListener('session-expired', expire);
    return () => window.removeEventListener('session-expired', expire);
  }, []);

  return (
    <ErrorBoundary onRetry={() => setSession(api.session())} resetKey={session}>
      <Suspense fallback={<Spinner label="Loading..." />}>
        <Screen session={session} setUser={setUser} />
      </Suspense>
    </ErrorBoundary>
  );
}

function Screen({ session, setUser }) {
  const user = use(session);
  return user
    ? <Dashboard user={user} onLogout={() => setUser(null)} />
    : <LoginPage onLogin={setUser} />;
}
