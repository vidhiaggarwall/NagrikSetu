import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bell,
  CheckCircle2,
  ClipboardList,
  Clock,
  FilePlus2,
  Loader2,
  ArrowRight,
} from 'lucide-react';
import {
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import { Badge, Button, Card, EmptyState, Spinner } from '../../components/common';
import { useAuth } from '../../context/AuthContext';
import { ApiError } from '../../services/api';
import { complaintService } from '../../services/complaintService';
import type { CitizenDashboardSummary } from '../../types/complaint';
import { formatDateTime, formatStatusLabel, getPriorityTone, getStatusTone } from '../../utils/formatters';

const CHART_COLORS = ['#9666BE', '#B993D9', '#E7C49A', '#C78DFF', '#34D399', '#F87171'];

export function CitizenDashboardPage() {
  const { user } = useAuth();
  const [summary, setSummary] = useState<CitizenDashboardSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    complaintService
      .getMySummary()
      .then((data) => {
        if (active) setSummary(data);
      })
      .catch((err) => {
        if (active) {
          setError(err instanceof ApiError ? err.detail : 'Unable to load dashboard data.');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return <Spinner size="lg" label="Loading your civic dashboard..." />;
  }

  if (error || !summary) {
    return (
      <Card variant="elevated" padding="lg">
        <p className="text-sm text-[var(--status-danger-text)]">{error || 'Dashboard unavailable.'}</p>
      </Card>
    );
  }

  const statCards = [
    { label: 'Total Complaints', value: summary.total_complaints, icon: ClipboardList, tone: 'text-[var(--accent-primary)]' },
    { label: 'Pending Review', value: summary.pending_complaints, icon: Clock, tone: 'text-[var(--status-warning-text)]' },
    { label: 'In Progress', value: summary.in_progress_complaints, icon: Loader2, tone: 'text-[var(--accent-metallic)]' },
    { label: 'Resolved', value: summary.resolved_complaints, icon: CheckCircle2, tone: 'text-[var(--status-success-text)]' },
  ];

  return (
    <div className="space-y-6">
      {/* Personalised Welcome & Quick Actions */}
      <Card variant="glass" padding="md" className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[var(--accent-primary)]">
            Welcome back
          </p>
          <h2 className="mt-0.5 text-xl font-bold text-[var(--text-primary)]">
            {user?.full_name}
          </h2>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            You have{' '}
            <Link to="/notifications" className="font-semibold text-[var(--accent-primary)] hover:underline">
              {summary.unread_notifications} unread notification{summary.unread_notifications === 1 ? '' : 's'}
            </Link>
            .
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link to="/notifications">
            <Button variant="secondary" size="sm" leftIcon={<Bell className="h-4 w-4" />}>
              Notifications ({summary.unread_notifications})
            </Button>
          </Link>
          <Link to="/report">
            <Button variant="primary" size="sm" leftIcon={<FilePlus2 className="h-4 w-4" />}>
              Report an Issue
            </Button>
          </Link>
        </div>
      </Card>

      {/* Metrics Grid */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {statCards.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.label} variant="default" padding="md">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                  {stat.label}
                </span>
                <Icon className={`h-4 w-4 ${stat.tone}`} />
              </div>
              <p className="mt-2 text-3xl font-extrabold text-[var(--text-primary)]">{stat.value}</p>
            </Card>
          );
        })}
      </div>

      {/* Chart + Recent Activity */}
      <div className="grid gap-6 lg:grid-cols-12">
        <Card variant="elevated" padding="md" className="lg:col-span-5">
          <h3 className="text-base font-bold text-[var(--text-primary)]">Status Distribution</h3>
          <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
            Breakdown of your submitted complaints
          </p>
          {summary.status_distribution.length === 0 ? (
            <div className="py-10 text-center text-sm text-[var(--text-muted)]">
              Submit your first complaint to view status distribution.
            </div>
          ) : (
            <div className="mt-4 h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={summary.status_distribution}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={52}
                    outerRadius={84}
                    paddingAngle={3}
                  >
                    {summary.status_distribution.map((entry, idx) => (
                      <Cell key={entry.name} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'var(--bg-elevated)',
                      borderColor: 'var(--border-strong)',
                      borderRadius: '0.5rem',
                      color: 'var(--text-primary)',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>

        <Card variant="default" padding="md" className="lg:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-base font-bold text-[var(--text-primary)]">Recent Activity</h3>
            <Link to="/complaints" className="text-xs font-semibold text-[var(--accent-primary)] hover:underline">
              View all complaints
            </Link>
          </div>
          {summary.recent_activity.length === 0 ? (
            <p className="py-8 text-center text-sm text-[var(--text-muted)]">No activity recorded yet.</p>
          ) : (
            <ul className="space-y-3">
              {summary.recent_activity.map((item) => (
                <li
                  key={item.id}
                  className="flex items-start justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <Badge tone={getStatusTone(item.status)}>{formatStatusLabel(item.status)}</Badge>
                      {item.department_name && <span className="text-xs text-[var(--text-muted)]">{item.department_name}</span>}
                    </div>
                    <p className="text-sm text-[var(--text-primary)]">{item.message}</p>
                  </div>
                  <span className="shrink-0 text-xs text-[var(--text-muted)]">
                    {formatDateTime(item.created_at)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      {/* Recent Complaints */}
      <Card variant="elevated" padding="md">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-base font-bold text-[var(--text-primary)]">Recent Complaints</h3>
          <Link to="/complaints">
            <Button variant="ghost" size="sm" rightIcon={<ArrowRight className="h-3.5 w-3.5" />}>
              All Complaints
            </Button>
          </Link>
        </div>

        {summary.recent_complaints.length === 0 ? (
          <EmptyState
            icon={<ClipboardList className="h-6 w-6" />}
            title="No complaints submitted yet"
            description="Report a civic issue in your neighbourhood to begin tracking its resolution."
            action={
              <Link to="/report">
                <Button variant="primary">Report an Issue</Button>
              </Link>
            }
          />
        ) : (
          <div className="divide-y divide-[var(--border-subtle)]">
            {summary.recent_complaints.map((c) => (
              <Link
                key={c.id}
                to={`/complaints/${c.id}`}
                className="flex flex-col justify-between gap-2 py-3.5 transition-colors hover:bg-[var(--bg-card)]/60 sm:flex-row sm:items-center px-2 rounded-xl"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-bold text-[var(--accent-primary)]">{c.reference_code}</span>
                    <span className="text-sm font-semibold text-[var(--text-primary)]">{c.title}</span>
                  </div>
                  <p className="text-xs text-[var(--text-secondary)]">
                    {c.category} • {c.address}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <Badge tone={getPriorityTone(c.priority)} className="capitalize">
                    {c.priority}
                  </Badge>
                  <Badge tone={getStatusTone(c.status)}>{formatStatusLabel(c.status)}</Badge>
                </div>
              </Link>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
