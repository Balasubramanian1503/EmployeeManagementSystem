import { Suspense, useEffect, useRef, useState, useTransition } from 'react';
import { api } from '../api.js';
import EmployeeForm from '../components/EmployeeForm.jsx';
import EmployeeTable from '../components/EmployeeTable.jsx';
import ErrorBoundary from '../components/ErrorBoundary.jsx';
import Spinner from '../components/Spinner.jsx';

const INITIAL_QUERY = { search: '', sort: 'id', order: 'desc', page: 1 };

export default function Dashboard({ user, onLogout }) {
  // The query and the promise for its results always change together.
  const [data, setData] = useState(() => ({
    query: INITIAL_QUERY,
    promise: api.list(INITIAL_QUERY),
  }));
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState(null); // null = closed, {} = new, row = edit
  const [isPending, startTransition] = useTransition();
  const [isLeaving, startLogout] = useTransition();

  const latestQuery = useRef(INITIAL_QUERY);

  // Inside a transition the old table stays on screen until new data arrives.
  function load(changes = {}) {
    const query = { ...latestQuery.current, ...changes };
    latestQuery.current = query;
    const promise = api.list(query);
    startTransition(() => setData({ query, promise }));
  }

  // Search 300 ms after the user stops typing.
  useEffect(() => {
    if (search === data.query.search) return;
    const timer = setTimeout(() => load({ search, page: 1 }), 300);
    return () => clearTimeout(timer);
  }, [search, data.query.search]);

  const logout = () =>
    startLogout(async () => {
      try {
        await api.logout();
        onLogout();
      } catch (err) {
        alert(`Could not sign out: ${err.message}`);
      }
    });

  return (
    <main className="dashboard">
      <header>
        <h1>Employees</h1>
        <div>
          <span>Signed in as <strong>{user.username}</strong></span>
          <button onClick={logout} disabled={isLeaving}>Sign out</button>
        </div>
      </header>

      <div className="toolbar">
        <input
          type="search"
          placeholder="Search name, email or department"
          aria-label="Search employees"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <button className="primary" onClick={() => setEditing({})}>Add employee</button>
      </div>

      {editing && (
        <EmployeeForm
          key={editing.id ?? 'new'}
          employee={editing}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            load();
          }}
        />
      )}

      <ErrorBoundary resetKey={data.promise} onRetry={() => load()}>
        <Suspense fallback={<Spinner label="Loading employees..." />}>
          <EmployeeTable
            promise={data.promise}
            query={data.query}
            isPending={isPending}
            onQueryChange={load}
            onEdit={setEditing}
            onDeleted={(id) => {
              setEditing((current) => (current?.id === id ? null : current));
              load();
            }}
          />
        </Suspense>
      </ErrorBoundary>
    </main>
  );
}
