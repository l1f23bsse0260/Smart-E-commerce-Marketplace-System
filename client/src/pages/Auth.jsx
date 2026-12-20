import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import { useApp } from '../context.jsx';

// FYP-1: register and login
export default function Auth() {
  const { setAuth } = useApp();
  const nav = useNavigate();
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'buyer' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setError(''); setBusy(true);
    try {
      const data = await api(`/auth/${mode}`, { method: 'POST', body: form });
      setAuth(data);
      nav('/');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="auth">
      <aside className="auth-side">
        <h2>Shop every brand in one place.</h2>
        <p>Compare prices across Zara, J. and Khaadi, find the best deal, and order once.</p>
      </aside>
      <form className="auth-form" onSubmit={submit}>
        <h1>{mode === 'login' ? 'Welcome back' : 'Create your account'}</h1>
        <p className="muted">{mode === 'login' ? 'Log in to place orders and track them.' : 'It takes less than a minute.'}</p>
        {mode === 'register' && <label>Full name<input value={form.name} onChange={set('name')} required /></label>}
        <label>Email<input type="email" value={form.email} onChange={set('email')} required /></label>
        <label>Password<input type="password" placeholder="At least 6 characters" value={form.password} onChange={set('password')} required /></label>
        {mode === 'register' && (
          <label>Account type
            <select value={form.role} onChange={set('role')}>
              <option value="buyer">Buyer</option>
              <option value="seller">Individual seller</option>
            </select>
          </label>
        )}
        {error && <p className="error">{error}</p>}
        <button type="submit" disabled={busy}>{busy ? 'Please wait…' : mode === 'login' ? 'Log in' : 'Create account'}</button>
        <p className="muted center">
          {mode === 'login' ? 'New to ShopSphere? ' : 'Already registered? '}
          <span className="link" onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError(''); }}>
            {mode === 'login' ? 'Create an account' : 'Log in'}
          </span>
        </p>
      </form>
    </div>
  );
}
