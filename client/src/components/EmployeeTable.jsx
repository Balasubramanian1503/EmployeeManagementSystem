import { startTransition, use, useOptimistic, useState } from 'react';
import { api } from '../api.js';

const COLUMNS = [
  ['name', 'Name'],
  ['email', 'Email'],
  ['department', 'Department'],
  ['salary', 'Salary'],
  ['joined_on', 'Joined'],
];

export default function EmployeeTable({ promise, query, isPending, onQueryChange, onEdit, onDeleted }) {
  const { rows, total, page, pages } = use(promise); // suspends until loaded
  const [visibleRows, hideRow] = useOptimistic(rows, (current, id) =>
    current.filter((row) => row.id !== id),
  );
  const [error, setError] = useState(null);

  function remove(row) {
    if (!window.confirm(`Delete ${row.name}?`)) return;
    setError(null);
    // The row disappears at once and comes back if the server refuses.
    startTransition(async () => {
      hideRow(row.id);
      try {
        await api.remove(row.id);
        onDeleted(row.id);
      } catch (err) {
        startTransition(() => setError(err.message));
        onQueryChange({}); // resync with the database
      }
    });
  }

  const sortBy = (sort) =>
    onQueryChange({
      sort,
      order: query.sort === sort && query.order === 'asc' ? 'desc' : 'asc',
      page: 1,
    });

  return (
    <section className={isPending ? 'card stale' : 'card'} aria-busy={isPending}>
      {error && <p className="error" role="alert">{error}</p>}
      <div className="scroll">
        <table>
          <thead>
            <tr>
              {COLUMNS.map(([key, label]) => (
                <th key={key} aria-sort={query.sort === key ? (query.order === 'asc' ? 'ascending' : 'descending') : undefined}>
                  <button className="sort" onClick={() => sortBy(key)}>
                    {label}{query.sort === key && (query.order === 'asc' ? ' ▲' : ' ▼')}
                  </button>
                </th>
              ))}
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {visibleRows.map((row) => (
              <tr key={row.id}>
                <td>{row.name}</td>
                <td>{row.email}</td>
                <td>{row.department}</td>
                <td>{row.salary.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                <td>{row.joined_on}</td>
                <td className="actions">
                  <button onClick={() => onEdit(row)}>Edit</button>
                  <button className="danger" onClick={() => remove(row)}>Delete</button>
                </td>
              </tr>
            ))}
            {visibleRows.length === 0 && (
              <tr><td colSpan={COLUMNS.length + 1} className="empty">No records found</td></tr>
            )}
          </tbody>
        </table>
      </div>
      <footer>
        <span>{total} record{total === 1 ? '' : 's'}</span>
        <div>
          <button disabled={isPending || page <= 1} onClick={() => onQueryChange({ page: page - 1 })}>Previous</button>
          <span>Page {page} of {pages}</span>
          <button disabled={isPending || page >= pages} onClick={() => onQueryChange({ page: page + 1 })}>Next</button>
        </div>
      </footer>
    </section>
  );
}
