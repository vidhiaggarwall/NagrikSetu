import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  Clock,
  Timer,
} from 'lucide-react';
import { Badge, Button, Card, Spinner } from '../../components/common';
import { adminService, type AdminOverview } from '../../services/adminService';
import type { Complaint } from '../../types/complaint';
import { formatDateTime, formatStatusLabel, getPriorityTone, getStatusTone } from '../../utils/formatters';

export function AdminDashboardPage() {
  const [overview, setOverview] = useState<AdminOverview | null>(null);
  const [urgentQueue, setUrgentQueue] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.all([
      adminService.getOverview(),
      adminService.getComplaints({ sort_by: 'priority_score', sort_dir: 'desc', page: 1, page_size: 5 }),
    ])
      .then(([ov, list]) => {
        if (active) {
          setOverview(ov);
          setUrgentQueue(list.items);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (loading || !overview) {
    return <Spinner size="lg" label="Loading Command Centre..." />;
  }

  const kpis = [
    { label: 'Total Complaints', value: overview.total_complaints, icon: ClipboardList },
    { label: 'Pending Action', value: overview.pending_complaints, icon: Clock },
    { label: 'In Progress', value: overview.in_progress_complaints, icon: Timer },
    { label: 'Resolved', value: overview.resolved_complaints, icon: CheckCircle2 },
    { label: 'High / Critical Open', value: overview.high_priority_complaints, icon: AlertTriangle },
    {
      label: 'Avg Resolution',
      value: overview.average_resolution_hours !== null ? `${overview.average_resolution_hours}h` : '—',
      icon: Timer,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
        {kpis.map((k) => {
          const Icon = k.icon;
          return (
            <Card key={k.label} variant="default" padding="md">
              <div className="flex items-center justify-between text-[var(--text-secondary)]">
                <span className="text-[11px] font-bold uppercase tracking-wider">{k.label}</span>
                <Icon className="h-4 w-4 text-[var(--accent-primary)]" />
              </div>
              <p className="mt-2 text-2xl font-extrabold text-[var(--text-primary)]">{k.value}</p>
            </Card>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <Card variant="elevated" padding="md" className="lg:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-bold text-[var(--text-primary)]">Highest Priority Queue</h2>
            <Link to="/admin/complaints">
              <Button variant="ghost" size="sm" rightIcon={<ArrowRight className="h-3.5 w-3.5" />}>
                Manage All
              </Button>
            </Link>
          </div>
          {urgentQueue.length === 0 ? (
            <p className="py-8 text-center text-sm text-[var(--text-muted)]">No complaints in queue.</p>
          ) : (
            <div className="divide-y divide-[var(--border-subtle)]">
              {urgentQueue.map((c) => (
                <div key={c.id} className="flex flex-col justify-between gap-2 py-3 sm:flex-row sm:items-center">
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-[var(--accent-primary)]">{c.reference_code}</span>
                      <span className="text-sm font-semibold text-[var(--text-primary)]">{c.title}</span>
                    </div>
                    <p className="text-xs text-[var(--text-secondary)]">
                      {c.category} • {c.address} • {formatDateTime(c.created_at)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <Badge tone={getPriorityTone(c.priority)} className="capitalize">
                      {c.priority} ({c.priority_score})
                    </Badge>
                    <Badge tone={getStatusTone(c.status)}>{formatStatusLabel(c.status)}</Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card variant="default" padding="md" className="lg:col-span-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-bold text-[var(--text-primary)]">Department Performance</h2>
            <Link to="/admin/departments" className="text-xs font-semibold text-[var(--accent-primary)] hover:underline">
              Departments
            </Link>
          </div>
          <div className="space-y-3">
            {overview.department_performance.map((d) => {
              const pct = d.total > 0 ? Math.round((d.resolved / d.total) * 100) : 0;
              return (
                <div key={d.id} className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-semibold text-[var(--text-primary)]">{d.name}</span>
                    <span className="text-xs text-[var(--text-secondary)]">
                      {d.resolved}/{d.total} resolved ({pct}%)
                    </span>
                  </div>
                  <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[var(--bg-secondary)]">
                    <div
                      className="h-full rounded-full bg-[var(--accent-primary)] transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      </div>
    </div>
  );
}
