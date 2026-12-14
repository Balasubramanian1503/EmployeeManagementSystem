import { useFormStatus } from 'react-dom';

// Reads the pending state of the <form> it sits in.
export default function SubmitButton({ children }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className="primary" disabled={pending}>
      {pending ? 'Please wait...' : children}
    </button>
  );
}
