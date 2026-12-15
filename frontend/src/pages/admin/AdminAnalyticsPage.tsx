import { useEffect, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Card, Select, Spinner } from '../../components/common';
import { adminService, type DepartmentItem } from '../../services/adminService';
import { apiRequest } from '../../services/api';
import { COMPLAINT_CATEGORIES } from '../../types/complaint';

interface AnalyticsData {
  total_complaints: number;
  resolved_complaints: number;
  resolution_rate_percent: number;
  average_resolution_hours: number | null;
  by_category: Array<{ category: string; count: number }>;
  by_status: Array<{ status: string; count: number }>;
  monthly_trends: Array<{ month: string; count: number }>;
  department_workload: Array<{ department: string; open: number; resolved: number; total: number }>;
  recurring_areas: Array<{ area: string; count: number }>;
}

const PIE_COLORS = ['#9666BE', '#B993D9', '#E7C49A', '#C78DFF', '#34D399', '#F87171'];

const TOOLTIP_STYLE = {
  backgroundColor: 'var(--bg-elevated)',
  borderColor: 'var(--border-strong)',
  borderRadius: '0.5rem',
  color: 'var(--text-primary)',
};

export function AdminAnalyticsPage() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [departments, setDepartments] = useState<DepartmentItem[]>([]);
  const [loading, setLoading] = useState(true);

  const [days, setDays] = useState('');
  const [category, setCategory] = useState('');
  const [departmentId, setDepartmentId] = useState('');

  useEffect(() => {
    adminService.getDepartments().then(setDepartments).catch(() => {});
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    const query = new URLSearchParams();
    if (days) query.set('days', days);
    if (category) query.set('category', category);
    if (departmentId) query.set('department_id', departmentId);
    const qs = query.toString();

    apiRequest<AnalyticsData>(`/admin/analytics${qs ? `?${qs}` : ''}`)
      .then((res) => {
        if (active) setData(res);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [days, category, departmentId]);

  if (loading || !data) {
    return <Spinner size="lg" label="Computing civic analytics..." />;
  }

  return (
    <div className="space-y-6">
      {/* Filters */}
      <Card variant="default" padding="md">
        <div className="grid gap-3 sm:grid-cols-3">
          <Select
            label="Timeframe"
            value={days}
            onChange={(e) => setDays(e.target.value)}
            options={[
              { value: '', label: 'All Time' },
              { value: '7', label: 'Last 7 Days' },
              { value: '30', label: 'Last 30 Days' },
              { value: '90', label: 'Last 90 Days' },
            ]}
          />
          <Select
            label="Category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            options={[
              { value: '', label: 'All Categories' },
              ...COMPLAINT_CATEGORIES.map((c) => ({ value: c, label: c })),
            ]}
          />
          <Select
            label="Department"
            value={departmentId}
            onChange={(e) => setDepartmentId(e.target.value)}
            options={[
              { value: '', label: 'All Departments' },
              ...departments.map((d) => ({ value: String(d.id), label: d.name })),
            ]}
          />
        </div>
      </Card>

      {/* Summary KPIs */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Card variant="default" padding="md">
          <p className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">Total Issues</p>
          <p className="mt-1 text-3xl font-extrabold text-[var(--text-primary)]">{data.total_complaints}</p>
        </Card>
        <Card variant="default" padding="md">
          <p className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">Resolved</p>
          <p className="mt-1 text-3xl font-extrabold text-[var(--status-success-text)]">{data.resolved_complaints}</p>
        </Card>
        <Card variant="default" padding="md">
          <p className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">Resolution Rate</p>
          <p className="mt-1 text-3xl font-extrabold text-[var(--accent-primary)]">{data.resolution_rate_percent}%</p>
        </Card>
        <Card variant="default" padding="md">
          <p className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">Avg Resolution Time</p>
          <p className="mt-1 text-3xl font-extrabold text-[var(--text-primary)]">
            {data.average_resolution_hours !== null ? `${data.average_resolution_hours}h` : '—'}
          </p>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card variant="elevated" padding="md">
          <h2 className="mb-4 text-base font-bold text-[var(--text-primary)]">Complaints by Category</h2>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.by_category}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" />
                <XAxis dataKey="category" tick={{ fontSize: 11, fill: 'var(--text-secondary)' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: 'var(--text-secondary)' }} />
                <Tooltip contentStyle={TOOLTIP_STYLE} />
                <Bar dataKey="count" fill="var(--accent-primary)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card variant="elevated" padding="md">
          <h2 className="mb-4 text-base font-bold text-[var(--text-primary)]">Complaints by Status</h2>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={data.by_status} dataKey="count" nameKey="status" innerRadius={50} outerRadius={86}>
                  {data.by_status.map((entry, idx) => (
                    <Cell key={entry.status} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={TOOLTIP_STYLE} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card variant="elevated" padding="md">
          <h2 className="mb-4 text-base font-bold text-[var(--text-primary)]">Monthly Reporting Trends</h2>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data.monthly_trends}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: 'var(--text-secondary)' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: 'var(--text-secondary)' }} />
                <Tooltip contentStyle={TOOLTIP_STYLE} />
                <Line type="monotone" dataKey="count" stroke="var(--accent-primary)" strokeWidth={2.5} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card variant="elevated" padding="md">
          <h2 className="mb-4 text-base font-bold text-[var(--text-primary)]">Department Workload</h2>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.department_workload}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" />
                <XAxis dataKey="department" tick={{ fontSize: 11, fill: 'var(--text-secondary)' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: 'var(--text-secondary)' }} />
                <Tooltip contentStyle={TOOLTIP_STYLE} />
                <Bar dataKey="open" stackId="a" fill="#C78DFF" />
                <Bar dataKey="resolved" stackId="a" fill="#34D399" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Recurring Areas */}
      <Card variant="default" padding="md">
        <h2 className="mb-3 text-base font-bold text-[var(--text-primary)]">Recurring Issue Areas</h2>
        {data.recurring_areas.length === 0 ? (
          <p className="text-sm text-[var(--text-muted)]">No recurring areas recorded yet.</p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {data.recurring_areas.map((a) => (
              <div
                key={a.area}
                className="flex items-center justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 py-3 text-sm"
              >
                <span className="truncate font-medium text-[var(--text-primary)]">{a.area}</span>
                <span className="ml-2 font-bold text-[var(--accent-primary)]">{a.count}</span>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
