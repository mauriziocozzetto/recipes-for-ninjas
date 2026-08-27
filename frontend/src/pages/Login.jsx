import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../auth';
import PasswordInput from '../components/PasswordInput';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await login(form);
      navigate('/');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mt-12 max-w-md">
      <header>
        <h2 className="text-gray-700 text-4xl font-semibold tracking-wider">Log in</h2>
        <h3 className="text-xl font-semibold tracking-wider">Welcome back, ninja</h3>
      </header>

      <form onSubmit={handleSubmit} className="mt-8 space-y-5">
        {error && <div className="bg-primary bg-opacity-10 text-primary p-4 rounded">{error}</div>}

        <div>
          <label className="block text-sm font-bold mb-1">Username</label>
          <input
            name="username"
            value={form.username}
            onChange={handleChange}
            required
            className="w-full p-3 rounded bg-white border border-gray-200 focus:border-primary focus:outline-none"
            placeholder="ninja"
          />
        </div>

        <div>
          <label className="block text-sm font-bold mb-1">Password</label>
          <PasswordInput
            name="password"
            value={form.password}
            onChange={handleChange}
            required
            placeholder="ninja123"
          />
        </div>

        <button
          type="submit"
          disabled={busy}
          className="btn text-white bg-primary hover:bg-opacity-80 transition ease-out duration-500 disabled:opacity-50"
        >
          {busy ? 'Logging in...' : 'Log in'}
        </button>

        <p className="text-sm text-gray-500">
          No account? <a href="/signup" className="text-primary hover:underline">Sign up</a>
        </p>
      </form>
    </div>
  );
}