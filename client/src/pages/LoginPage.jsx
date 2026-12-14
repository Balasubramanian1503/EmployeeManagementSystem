import { useActionState, useState } from 'react';
import { api } from '../api.js';
import SubmitButton from '../components/SubmitButton.jsx';

export default function LoginPage({ onLogin }) {
  const [mode, setMode] = useState('login');
  const [showPassword, setShowPassword] = useState(false);
  const isLogin = mode === 'login';

  const [state, submit] = useActionState(async (_previous, formData) => {
    const credentials = Object.fromEntries(formData);
    try {
      const { user } = await (isLogin ? api.login : api.register)(credentials);
      onLogin(user);
      return { error: null };
    } catch (err) {
      return { error: err.message, username: credentials.username };
    }
  }, { error: null });

  return (
    <main className="auth-page">
      <section className="card auth">
        <div className="auth-brand" aria-hidden="true">EM</div>
        <p className="auth-eyebrow">EMPLOYEE MANAGEMENT</p>
        <h1>{isLogin ? 'Welcome back' : 'Create your account'}</h1>
        <p className="auth-description">
          {isLogin ? 'Sign in to manage your employee records.' : 'Set up an account to get started.'}
        </p>

        <form action={submit}>
          <label>
            Username
            <input
              name="username"
              required
              autoComplete="username"
              placeholder="Enter your username"
              defaultValue={state.username}
            />
          </label>
          <label>
            Password
            <div className="password-field">
              <input
                name="password"
                type={showPassword ? 'text' : 'password'}
                required
                minLength={isLogin ? undefined : 8}
                autoComplete={isLogin ? 'current-password' : 'new-password'}
                placeholder="Enter your password"
              />
              <button
                className="password-toggle"
                type="button"
                onClick={() => setShowPassword((visible) => !visible)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
          </label>
          {state.error && <p className="error" role="alert">{state.error}</p>}
          <SubmitButton>{isLogin ? 'Sign in' : 'Create account'}</SubmitButton>
        </form>

        <div className="auth-switch">
          {isLogin ? 'New to Employee Manager?' : 'Already have an account?'}
          <button className="link" type="button" onClick={() => setMode(isLogin ? 'register' : 'login')}>
            {isLogin ? 'Create an account' : 'Sign in'}
          </button>
        </div>
      </section>
      <p className="auth-footer">Employee Manager · Simple employee record management</p>
    </main>
  );
}
