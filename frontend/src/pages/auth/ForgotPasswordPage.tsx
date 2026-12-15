import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { KeyRound } from 'lucide-react';
import { Button, Card, Input } from '../../components/common';
import { ApiError } from '../../services/api';
import { authService } from '../../services/authService';

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [token, setToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [step, setStep] = useState<'request' | 'reset' | 'done'>('request');
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleRequest = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await authService.forgotPassword(email);
      setMessage(res.message);
      if (res.dev_reset_token) {
        setToken(res.dev_reset_token);
      }
      setStep('reset');
    } catch (err) {
      setError(err instanceof ApiError ? err.detail : 'Unable to process request.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await authService.resetPassword({
        token,
        new_password: newPassword,
        confirm_password: confirmPassword,
      });
      setMessage(res.message);
      setStep('done');
    } catch (err) {
      setError(err instanceof ApiError ? err.detail : 'Unable to reset password.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto flex max-w-md px-4 py-14 sm:px-6">
      <Card variant="elevated" padding="lg" className="w-full space-y-6">
        <div className="space-y-1.5 text-center">
          <h1 className="text-2xl font-bold text-[var(--text-primary)]">Reset Password</h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Recover access to your NagrikSetu account
          </p>
        </div>

        {error && (
          <div role="alert" className="rounded-xl bg-[var(--status-danger-bg)] px-4 py-3 text-sm font-medium text-[var(--status-danger-text)]">
            {error}
          </div>
        )}

        {message && (
          <div className="rounded-xl bg-[var(--status-info-bg)] px-4 py-3 text-sm text-[var(--status-info-text)]">
            {message}
          </div>
        )}

        {step === 'request' && (
          <form onSubmit={handleRequest} className="space-y-4">
            <Input
              label="Account Email"
              type="email"
              required
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <Button type="submit" variant="primary" size="lg" isLoading={submitting} leftIcon={<KeyRound className="h-4 w-4" />} className="w-full">
              Send Reset Instructions
            </Button>
          </form>
        )}

        {step === 'reset' && (
          <form onSubmit={handleReset} className="space-y-4">
            <Input
              label="Reset Token"
              required
              placeholder="Paste your reset token"
              value={token}
              onChange={(e) => setToken(e.target.value)}
            />
            <Input
              label="New Password"
              type="password"
              required
              placeholder="Minimum 8 characters"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
            <Input
              label="Confirm New Password"
              type="password"
              required
              placeholder="Repeat new password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
            <Button type="submit" variant="primary" size="lg" isLoading={submitting} className="w-full">
              Update Password
            </Button>
          </form>
        )}

        {step === 'done' && (
          <div className="text-center">
            <Link to="/login">
              <Button variant="primary" className="w-full">
                Proceed to Sign In
              </Button>
            </Link>
          </div>
        )}

        <p className="border-t border-[var(--border-subtle)] pt-4 text-center text-sm text-[var(--text-secondary)]">
          <Link to="/login" className="font-semibold text-[var(--accent-primary)] hover:underline">
            Back to Sign In
          </Link>
        </p>
      </Card>
    </div>
  );
}
