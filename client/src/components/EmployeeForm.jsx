import { useActionState } from 'react';
import { api } from '../api.js';
import SubmitButton from './SubmitButton.jsx';

const FIELDS = [
  { name: 'name', label: 'Name', maxLength: 100 },
  { name: 'email', label: 'Email', type: 'email', maxLength: 150 },
  { name: 'department', label: 'Department', maxLength: 60 },
  { name: 'salary', label: 'Salary', type: 'number', min: 0, step: '0.01' },
  { name: 'joined_on', label: 'Joining date', type: 'date' },
];

export default function EmployeeForm({ employee, onSaved, onClose }) {
  const isNew = !employee.id;

  const [state, submit, isSaving] = useActionState(async (_previous, formData) => {
    const values = Object.fromEntries(formData);
    try {
      await (isNew ? api.create(values) : api.update(employee.id, values));
      onSaved();
      return { error: null, values };
    } catch (err) {
      // React resets forms after an action, so hand the typed values back.
      return { error: err.message, values };
    }
  }, { error: null, values: employee });

  return (
    <section className="card">
      <h2>{isNew ? 'New employee' : `Edit ${employee.name}`}</h2>
      <form action={submit} className="grid">
        {FIELDS.map(({ label, ...props }) => (
          <label key={props.name}>
            {label}
            <input {...props} required defaultValue={state.values[props.name] ?? ''} />
          </label>
        ))}
        {state.error && <p className="error" role="alert">{state.error}</p>}
        <div className="actions">
          <SubmitButton>{isNew ? 'Create' : 'Save changes'}</SubmitButton>
          <button type="button" onClick={onClose} disabled={isSaving}>Cancel</button>
        </div>
      </form>
    </section>
  );
}
