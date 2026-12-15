import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ClipboardList, FilePlus2, Search } from 'lucide-react';
import { Badge, Button, Card, EmptyState, Input, Select, Spinner } from '../../components/common';
import { complaintService } from '../../services/complaintService';
import { COMPLAINT_CATEGORIES, type PaginatedComplaints } from '../../types/complaint';
import { formatDateTime, formatStatusLabel, getPriorityTone, getStatusTone } from '../../utils/formatters';

export function MyComplaintsPage() {
  const [data, setData] = useState<PaginatedComplaints | null>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [category, setCategory] = useState('');
  const [page, setPage] = useState(1);

  useEffect(() => {
    let active = true;
    setLoading(true);
    complaintService
      .getMyComplaints({ search, status, category, page, page_size: 10 })
      .then((res) => {
        if (active) setData(res);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [search, status, category, page]);

  return (
    <div className="space-y-6">
      <Card variant="default" padding="md">
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="relative">
            <Input
              label="Search"
              placeholder="Reference, title or address..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
            />
            <Search className="pointer-events-none absolute right-3 top-9 h-4 w-4 text-[var(--text-muted)]" />
          </div>
          <Select
            label="Status"
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
            options={[
              { value: '', label: 'All Statuses' },
              { value: 'submitted', label: 'Submitted' },
              { value: 'under_review', label: 'Under Review' },
              { value: 'assigned', label: 'Assigned' },
              { value: 'in_progress', label: 'In Progress' },
              { value: 'resolved', label: 'Resolved' },
              { value: 'rejected', label: 'Rejected' },
            ]}
          />
          <Select
            label="Category"
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              setPage(1);
            }}
            options={[
              { value: '', label: 'All Categories' },
              ...COMPLAINT_CATEGORIES.map((c) => ({ value: c, label: c })),
            ]}
          />
        </div>
      </Card>

      {loading ? (
        <Spinner label="Loading your complaints..." />
      ) : !data || data.items.length === 0 ? (
        <EmptyState
          icon={<ClipboardList className="h-6 w-6" />}
          title="No complaints found"
          description="Try adjusting your filters or submit a new civic issue."
          action={
            <Link to="/report">
              <Button variant="primary" leftIcon={<FilePlus2 className="h-4 w-4" />}>
                Report an Issue
              </Button>
            </Link>
          }
        />
      ) : (
        <div className="space-y-3">
          {data.items.map((c) => (
            <Link key={c.id} to={`/complaints/${c.id}`} className="block">
              <Card variant="elevated" padding="md" className="hover:border-[var(--accent-primary)]">
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-bold text-[var(--accent-primary)]">{c.reference_code}</span>
                      <h3 className="text-base font-bold text-[var(--text-primary)]">{c.title}</h3>
                    </div>
                    <p className="text-xs text-[var(--text-secondary)]">
                      {c.category} • {c.address} • {formatDateTime(c.created_at)}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {c.department && <Badge tone="neutral">{c.department.name}</Badge>}
                    <Badge tone={getPriorityTone(c.priority)} className="capitalize">{c.priority}</Badge>
                    <Badge tone={getStatusTone(c.status)}>{formatStatusLabel(c.status)}</Badge>
                  </div>
                </div>
              </Card>
            </Link>
          ))}

          {data.total_pages > 1 && (
            <div className="flex items-center justify-between pt-2">
              <p className="text-xs text-[var(--text-secondary)]">
                Page {data.page} of {data.total_pages} ({data.total} total)
              </p>
              <div className="flex gap-2">
                <Button variant="secondary" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
                  Previous
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={page >= data.total_pages}
                  onClick={() => setPage((p) => p + 1)}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
