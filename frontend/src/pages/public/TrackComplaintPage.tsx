import { useEffect, useState, type FormEvent } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Search, Shield, MapPin, Building2, ArrowRight } from 'lucide-react';
import { Badge, Button, Card, Input, Spinner } from '../../components/common';
import { StatusTimeline } from '../../components/complaints/StatusTimeline';
import { ApiError } from '../../services/api';
import { publicService, type PublicTrackedComplaint } from '../../services/publicService';
import type { ComplaintStatus } from '../../types/complaint';
import {
  formatDateTime,
  formatStatusLabel,
  getPriorityTone,
  getStatusTone,
} from '../../utils/formatters';

export function TrackComplaintPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialRef = searchParams.get('ref') || '';
  const [refInput, setRefInput] = useState(initialRef);
  const [result, setResult] = useState<PublicTrackedComplaint | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const performLookup = async (code: string) => {
    const clean = code.trim().toUpperCase();
    if (!clean) return;
    setLoading(true);
    setError(null);
    try {
      const data = await publicService.trackByReference(clean);
      setResult(data);
    } catch (err) {
      setResult(null);
      setError(
        err instanceof ApiError
          ? err.detail
          : 'Unable to look up complaint reference. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialRef) {
      void performLookup(initialRef);
    }
  }, [initialRef]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const clean = refInput.trim().toUpperCase();
    if (!clean) return;
    setSearchParams({ ref: clean });
    void performLookup(clean);
  };

  return (
    <div className="page-shell space-y-6 py-8">
      <div className="flex flex-col justify-between gap-4 border-b border-[var(--border-subtle)] pb-6 lg:flex-row lg:items-end">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[var(--accent-primary)]">
            Public Transparency Portal
          </p>
          <h1 className="mt-1 text-3xl font-extrabold text-[var(--text-primary)] sm:text-4xl">
            Track a Civic Complaint
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-[var(--text-secondary)]">
            Enter a NagrikSetu reference code (e.g., <code className="font-semibold">NS-2026-00001</code>)
            to inspect its live municipal status and official timeline. Citizen personal details are never exposed.
          </p>
        </div>
        <Badge tone="info" className="self-start lg:self-auto">
          <Shield className="h-3.5 w-3.5" />
          Zero-PII Public Lookup
        </Badge>
      </div>

      <Card variant="elevated" padding="md">
        <form onSubmit={handleSubmit} className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="flex-1">
            <Input
              label="Complaint Reference Code"
              placeholder="NS-2026-00001"
              value={refInput}
              onChange={(e) => setRefInput(e.target.value)}
            />
          </div>
          <Button
            type="submit"
            variant="primary"
            size="md"
            isLoading={loading}
            leftIcon={<Search className="h-4 w-4" />}
            className="sm:h-10"
          >
            Track Status
          </Button>
        </form>
      </Card>

      {loading && <Spinner label="Fetching complaint timeline..." />}

      {error && (
        <Card variant="default" padding="md" className="border-[var(--status-danger-text)]/30">
          <p className="text-sm font-medium text-[var(--status-danger-text)]">{error}</p>
        </Card>
      )}

      {result && !loading && (
        <div className="grid gap-6 lg:grid-cols-12">
          <Card variant="elevated" padding="lg" className="lg:col-span-5 space-y-4 h-fit">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="amethyst">{result.reference_code}</Badge>
              <Badge tone={getStatusTone(result.status)}>{formatStatusLabel(result.status)}</Badge>
              <Badge tone={getPriorityTone(result.priority)} className="capitalize">
                {result.priority} ({result.priority_score}/100)
              </Badge>
            </div>

            <h2 className="text-xl font-bold text-[var(--text-primary)]">{result.title}</h2>
            <p className="text-xs text-[var(--text-muted)]">
              Category: {result.category} • Logged {formatDateTime(result.created_at)}
            </p>

            <div className="space-y-2 border-t border-[var(--border-subtle)] pt-4 text-sm text-[var(--text-secondary)]">
              <p className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-[var(--accent-primary)] shrink-0" />
                <span>{result.area_label}</span>
              </p>
              <p className="flex items-center gap-2">
                <Building2 className="h-4 w-4 text-[var(--accent-primary)] shrink-0" />
                <span>{result.department_name || 'Awaiting department assignment'}</span>
              </p>
            </div>

            <div className="pt-2">
              <Link to="/map">
                <Button variant="secondary" size="sm" rightIcon={<ArrowRight className="h-3.5 w-3.5" />}>
                  View City Map
                </Button>
              </Link>
            </div>
          </Card>

          <Card variant="default" padding="lg" className="lg:col-span-7">
            <h3 className="mb-5 text-base font-bold text-[var(--text-primary)]">
              Official Resolution Timeline
            </h3>
            <StatusTimeline
              updates={result.updates.map((u, idx) => ({
                id: idx + 1,
                status: u.status as ComplaintStatus,
                message: u.message,
                department_name: u.department_name,
                created_at: u.created_at,
              }))}
            />
          </Card>
        </div>
      )}
    </div>
  );
}
