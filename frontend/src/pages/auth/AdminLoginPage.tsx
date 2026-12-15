import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import { Badge, Button, Card, Input } from '../../components/common';
import { useAuth } from '../../context/AuthContext';
import { ApiError } from '../../services/api';

export function AdminLoginPage() {
  const navigate = useNavigate();
  const { adminLogin } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await adminLogin({ email, password });
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(err instanceof ApiError ? err.detail : 'Administrator authentication failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto flex max-w-md px-4 py-14 sm:px-6">
      <Card variant="elevated" padding="lg" className="w-full space-y-6">
        <div className="space-y-2 text-center">
          <Badge tone="amethyst" className="mx-auto">
            <ShieldCheck className="h-3.5 w-3.5" />
            Authorised Personnel Only
          </Badge>
          <h1 className="text-2xl font-bold text-[var(--text-primary)]">Admin Command Centre</h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Sign in with your provisioned municipal administrator credentials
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
            label="Administrator Email"
            type="email"
            name="email"
            required
            autoComplete="email"
            placeholder="admin@nagriksetu.local"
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

          <Button
            type="submit"
            variant="primary"
            size="lg"
            isLoading={submitting}
            leftIcon={<ShieldCheck className="h-4 w-4" />}
            className="w-full"
          >
            Access Command Centre
          </Button>
        </form>

        <p className="border-t border-[var(--border-subtle)] pt-4 text-center text-xs text-[var(--text-muted)]">
          Citizen account?{' '}
          <Link to="/login" className="font-semibold text-[var(--accent-primary)] hover:underline">
            Use Citizen Sign In
          </Link>
        </p>
      </Card>
    </div>
  );
}
