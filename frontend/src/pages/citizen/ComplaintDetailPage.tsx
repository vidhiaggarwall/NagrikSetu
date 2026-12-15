import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Building2, MapPin } from 'lucide-react';
import { Badge, Button, Card, Spinner } from '../../components/common';
import { StatusTimeline } from '../../components/complaints/StatusTimeline';
import { ApiError, resolveAssetUrl } from '../../services/api';
import { complaintService } from '../../services/complaintService';
import type { Complaint } from '../../types/complaint';
import { formatDateTime, formatStatusLabel, getPriorityTone, getStatusTone } from '../../utils/formatters';

export function ComplaintDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [complaint, setComplaint] = useState<Complaint | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    let active = true;
    complaintService
      .getComplaintById(Number(id))
      .then((res) => {
        if (active) setComplaint(res);
      })
      .catch((err) => {
        if (active) setError(err instanceof ApiError ? err.detail : 'Unable to load complaint.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  if (loading) return <Spinner size="lg" label="Loading complaint details..." />;

  if (error || !complaint) {
    return (
      <Card variant="elevated" padding="lg" className="space-y-4">
        <p className="text-sm text-[var(--status-danger-text)]">{error || 'Complaint not found.'}</p>
        <Link to="/complaints">
          <Button variant="secondary" size="sm" leftIcon={<ArrowLeft className="h-4 w-4" />}>
            Back to My Complaints
          </Button>
        </Link>
      </Card>
    );
  }

  const imageUrl = resolveAssetUrl(complaint.image_path);

  return (
    <div className="space-y-6">
      <Link to="/complaints" className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--accent-primary)] hover:underline">
        <ArrowLeft className="h-4 w-4" />
        Back to My Complaints
      </Link>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          <Card variant="elevated" padding="lg" className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="amethyst">{complaint.reference_code}</Badge>
              <Badge tone={getStatusTone(complaint.status)}>{formatStatusLabel(complaint.status)}</Badge>
              <Badge tone={getPriorityTone(complaint.priority)} className="capitalize">
                {complaint.priority} Priority ({complaint.priority_score})
              </Badge>
            </div>

            <h2 className="text-2xl font-bold text-[var(--text-primary)]">{complaint.title}</h2>
            <p className="text-xs text-[var(--text-muted)]">
              Category: {complaint.category} • Submitted {formatDateTime(complaint.created_at)}
            </p>

            <p className="text-sm leading-relaxed text-[var(--text-secondary)]">{complaint.description}</p>

            {complaint.additional_details && (
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-3.5">
                <p className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                  Additional Details
                </p>
                <p className="mt-1 text-sm text-[var(--text-primary)]">{complaint.additional_details}</p>
              </div>
            )}

            <div className="flex flex-wrap gap-4 border-t border-[var(--border-subtle)] pt-4 text-sm text-[var(--text-secondary)]">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-[var(--accent-primary)]" />
                {complaint.address}
              </span>
              {complaint.department && (
                <span className="inline-flex items-center gap-1.5">
                  <Building2 className="h-4 w-4 text-[var(--accent-primary)]" />
                  {complaint.department.name}
                </span>
              )}
            </div>

            {complaint.resolution_notes && (
              <div className="rounded-xl bg-[var(--status-success-bg)] p-4 text-sm text-[var(--status-success-text)]">
                <p className="font-bold">Official Resolution Notes</p>
                <p className="mt-1">{complaint.resolution_notes}</p>
              </div>
            )}
          </Card>

          {imageUrl && (
            <Card variant="default" padding="md">
              <h3 className="mb-3 text-sm font-bold text-[var(--text-primary)]">Uploaded Photo</h3>
              <img
                src={imageUrl}
                alt={complaint.title}
                className="max-h-96 w-full rounded-xl object-cover"
              />
            </Card>
          )}
        </div>

        <div className="space-y-6 lg:col-span-5">
          <Card variant="elevated" padding="lg">
            <h3 className="mb-5 text-base font-bold text-[var(--text-primary)]">Status Timeline</h3>
            <StatusTimeline updates={complaint.updates} />
          </Card>

          {complaint.priority_factors && (
            <Card variant="default" padding="lg" className="space-y-3">
              <h3 className="text-base font-bold text-[var(--text-primary)]">Explainable Priority Factors</h3>
              <p className="text-xs text-[var(--text-secondary)]">
                Rule-based score breakdown (0–100 scale):
              </p>
              <dl className="grid grid-cols-2 gap-2 text-xs">
                <dt className="text-[var(--text-secondary)]">Reported Severity</dt>
                <dd className="text-right font-semibold text-[var(--text-primary)]">
                  +{String(complaint.priority_factors.severity_weight ?? 0)}
                </dd>
                <dt className="text-[var(--text-secondary)]">Category Risk</dt>
                <dd className="text-right font-semibold text-[var(--text-primary)]">
                  +{String(complaint.priority_factors.category_risk_weight ?? 0)}
                </dd>
                <dt className="text-[var(--text-secondary)]">Time Elapsed</dt>
                <dd className="text-right font-semibold text-[var(--text-primary)]">
                  +{String(complaint.priority_factors.time_elapsed_weight ?? 0)}
                </dd>
                <dt className="text-[var(--text-secondary)]">Nearby Duplicates</dt>
                <dd className="text-right font-semibold text-[var(--text-primary)]">
                  +{String(complaint.priority_factors.nearby_duplicates_weight ?? 0)}
                </dd>
              </dl>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
