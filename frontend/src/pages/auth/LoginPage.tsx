import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogIn, ShieldCheck } from 'lucide-react';
import { Button, Card, Input } from '../../components/common';
import { useAuth } from '../../context/AuthContext';
import { ApiError } from '../../services/api';

export function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const user = await login({ email, password });
      navigate(user.role === 'admin' ? '/admin' : '/dashboard', { replace: true });
    } catch (err) {
      setError(err instanceof ApiError ? err.detail : 'Unable to sign in. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto flex max-w-md px-4 py-14 sm:px-6">
      <Card variant="elevated" padding="lg" className="w-full space-y-6">
        <div className="space-y-1.5 text-center">
          <h1 className="text-2xl font-bold text-[var(--text-primary)]">Citizen Sign In</h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Access your NagrikSetu dashboard and track reported issues
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="rounded-xl bg-[var(--status-danger-bg)] px-4 py-3 text-sm font-medium text-[var(--status-danger-text)]"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Email Address"
            type="email"
            name="email"
            required
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <Input
            label="Password"
            type="password"
            name="password"
            required
            autoComplete="current-password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <div className="flex justify-end">
            <Link to="/forgot-password" className="text-xs font-medium text-[var(--accent-primary)] hover:underline">
              Forgot password?
            </Link>
          </div>

          <Button
            type="submit"
            variant="primary"
            size="lg"
            isLoading={submitting}
            leftIcon={<LogIn className="h-4 w-4" />}
            className="w-full"
          >
            Sign In
          </Button>
        </form>

        <div className="space-y-3 border-t border-[var(--border-subtle)] pt-4 text-center text-sm">
          <p className="text-[var(--text-secondary)]">
            New to NagrikSetu?{' '}
            <Link to="/register" className="font-semibold text-[var(--accent-primary)] hover:underline">
              Create a citizen account
            </Link>
          </p>
          <p className="text-xs text-[var(--text-muted)]">
            <Link to="/admin/login" className="inline-flex items-center gap-1 hover:text-[var(--accent-primary)]">
              <ShieldCheck className="h-3.5 w-3.5" />
              Municipal Administrator Portal
            </Link>
          </p>
        </div>
      </Card>
    </div>
  );
}
