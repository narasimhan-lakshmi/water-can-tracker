import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import api from '../api/axios.js';
import AuthCard from '../components/layout/AuthCard.jsx';
import PageShell from '../components/layout/PageShell.jsx';
import Button from '../components/ui/Button.jsx';
import TextField from '../components/ui/TextField.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export default function Register() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'SECURITY',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  const updateField = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const { data } = await api.post('/auth/register', form);
      setSuccess(data.message);
      setTimeout(() => navigate('/login'), 1500);
    } catch (err) {
      const message =
        err.response?.data?.message || 'Registration failed. Please try again.';
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <PageShell centered>
      <AuthCard
        title="Register"
        subtitle="Water Can Tracker"
        footer={
          <>
            Already have an account?{' '}
            <Link
              to="/login"
              className="font-semibold text-[#0f172a] underline underline-offset-2"
            >
              Sign in
            </Link>
          </>
        }
      >
        {error && (
          <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
            {success}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <TextField
            id="name"
            label="Name"
            value={form.name}
            onChange={updateField('name')}
            placeholder="your_name"
            required
            autoComplete="name"
          />

          <TextField
            id="email"
            label="Email"
            type="email"
            value={form.email}
            onChange={updateField('email')}
            placeholder="your_email"
            required
            autoComplete="email"
          />

          <TextField
            id="password"
            label="Password"
            type="password"
            value={form.password}
            onChange={updateField('password')}
            placeholder="••••••••"
            required
            autoComplete="new-password"
            showToggle
            showPassword={showPassword}
            onTogglePassword={() => setShowPassword((prev) => !prev)}
          />

          <div>
            <label
              htmlFor="role"
              className="mb-2 block text-xs font-medium tracking-wide text-[#6b7280] uppercase"
            >
              Role
            </label>
            <select
              id="role"
              value={form.role}
              onChange={updateField('role')}
              className="w-full rounded-xl border border-[#e5e7eb] bg-white px-4 py-3 text-sm text-[#0f172a] outline-none transition focus:border-[#0f172a]"
            >
              <option value="ADMIN">Admin</option>
              <option value="SECURITY">Security Guard</option>
            </select>
          </div>

          <div className="pt-2">
            <Button type="submit" disabled={loading}>
              {loading ? 'Creating account...' : 'Register'}
            </Button>
          </div>
        </form>
      </AuthCard>
    </PageShell>
  );
}
