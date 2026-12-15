import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Eye, Search } from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Input,
  Modal,
  Select,
  Spinner,
  Textarea,
} from '../../components/common';
import { StatusTimeline } from '../../components/complaints/StatusTimeline';
import { adminService, type DepartmentItem } from '../../services/adminService';
import { ApiError, resolveAssetUrl } from '../../services/api';
import {
  COMPLAINT_CATEGORIES,
  type Complaint,
  type ComplaintStatus,
  type PaginatedComplaints,
  type PriorityLevel,
} from '../../types/complaint';
import { formatDateTime, formatStatusLabel, getPriorityTone, getStatusTone } from '../../utils/formatters';

export function AdminComplaintsPage() {
  const [data, setData] = useState<PaginatedComplaints | null>(null);
  const [departments, setDepartments] = useState<DepartmentItem[]>([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [category, setCategory] = useState('');
  const [priority, setPriority] = useState('');
  const [sortBy, setSortBy] = useState('created_at');
  const [page, setPage] = useState(1);

  const [selected, setSelected] = useState<Complaint | null>(null);
  const [assignDeptId, setAssignDeptId] = useState('');
  const [assignNotes, setAssignNotes] = useState('');
  const [newStatus, setNewStatus] = useState<ComplaintStatus>('under_review');
  const [statusMsg, setStatusMsg] = useState('');
  const [resolutionNotes, setResolutionNotes] = useState('');
  const [overridePrio, setOverridePrio] = useState<PriorityLevel>('high');
  const [overrideReason, setOverrideReason] = useState('');
  const [actionErr, setActionErr] = useState<string | null>(null);
  const [actionBusy, setActionBusy] = useState(false);

  const loadComplaints = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminService.getComplaints({
        search,
        status,
        category,
        priority,
        sort_by: sortBy,
        sort_dir: 'desc',
        page,
        page_size: 12,
      });
      setData(res);
    } finally {
      setLoading(false);
    }
  }, [search, status, category, priority, sortBy, page]);

  useEffect(() => {
    void loadComplaints();
  }, [loadComplaints]);

  useEffect(() => {
    adminService.getDepartments().then(setDepartments).catch(() => {});
  }, []);

  const openModal = (c: Complaint) => {
    setSelected(c);
    setAssignDeptId(c.department_id ? String(c.department_id) : String(departments[0]?.id || ''));
    setAssignNotes('');
    setNewStatus(c.status);
    setStatusMsg('');
    setResolutionNotes(c.resolution_notes || '');
    setOverridePrio(c.priority);
    setOverrideReason('');
    setActionErr(null);
  };

  const handleAssign = async (e: FormEvent) => {
    e.preventDefault();
    if (!selected || !assignDeptId) return;
    setActionErr(null);
    setActionBusy(true);
    try {
      const updated = await adminService.assignDepartment(selected.id, Number(assignDeptId), assignNotes);
      setSelected(updated);
      await loadComplaints();
    } catch (err) {
      setActionErr(err instanceof ApiError ? err.detail : 'Department assignment failed.');
    } finally {
      setActionBusy(false);
    }
  };

  const handleStatusUpdate = async (e: FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    setActionErr(null);
    setActionBusy(true);
    try {
      const updated = await adminService.updateStatus(selected.id, {
        status: newStatus,
        message: statusMsg || `Status updated to ${formatStatusLabel(newStatus)}.`,
        resolution_notes: resolutionNotes || undefined,
      });
      setSelected(updated);
      setStatusMsg('');
      await loadComplaints();
    } catch (err) {
      setActionErr(err instanceof ApiError ? err.detail : 'Status update failed.');
    } finally {
      setActionBusy(false);
    }
  };

  const handlePriorityOverride = async (e: FormEvent) => {
    e.preventDefault();
    if (!selected || overrideReason.trim().length < 5) {
      setActionErr('Please provide a reason (minimum 5 characters) for priority override.');
      return;
    }
    setActionErr(null);
    setActionBusy(true);
    try {
      const updated = await adminService.overridePriority(selected.id, {
        priority: overridePrio,
        reason: overrideReason,
      });
      setSelected(updated);
      setOverrideReason('');
      await loadComplaints();
    } catch (err) {
      setActionErr(err instanceof ApiError ? err.detail : 'Priority override failed.');
    } finally {
      setActionBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Filters */}
      <Card variant="default" padding="md">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <div className="relative">
            <Input
              label="Search"
              placeholder="Ref, title, address..."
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
          <Select
            label="Priority"
            value={priority}
            onChange={(e) => {
              setPriority(e.target.value);
              setPage(1);
            }}
            options={[
              { value: '', label: 'All Priorities' },
              { value: 'critical', label: 'Critical' },
              { value: 'high', label: 'High' },
              { value: 'medium', label: 'Medium' },
              { value: 'low', label: 'Low' },
            ]}
          />
          <Select
            label="Sort By"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            options={[
              { value: 'created_at', label: 'Newest First' },
              { value: 'priority_score', label: 'Highest Priority Score' },
              { value: 'status', label: 'Status' },
            ]}
          />
        </div>
      </Card>

      {/* Table */}
      {loading ? (
        <Spinner label="Loading complaints queue..." />
      ) : !data || data.items.length === 0 ? (
        <EmptyState
          title="No complaints match these filters"
          description="Try clearing search or filter criteria."
        />
      ) : (
        <Card variant="elevated" padding="none" className="overflow-hidden">
          {/* Mobile Card View (< md) */}
          <div className="divide-y divide-[var(--border-subtle)] md:hidden">
            {data.items.map((c) => (
              <div key={c.id} className="space-y-2.5 p-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[var(--accent-primary)]">{c.reference_code}</span>
                  <Badge tone={getStatusTone(c.status)}>{formatStatusLabel(c.status)}</Badge>
                </div>
                <p className="font-semibold text-[var(--text-primary)]">{c.title}</p>
                <p className="text-xs text-[var(--text-secondary)]">
                  {c.category} • {c.address}
                </p>
                <div className="flex items-center justify-between gap-2 pt-1">
                  <Badge tone={getPriorityTone(c.priority)} className="capitalize">
                    {c.priority} ({c.priority_score})
                  </Badge>
                  <Button
                    variant="secondary"
                    size="sm"
                    leftIcon={<Eye className="h-3.5 w-3.5" />}
                    onClick={() => openModal(c)}
                  >
                    Manage
                  </Button>
                </div>
              </div>
            ))}
          </div>

          {/* Desktop Table View (md+) */}
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[var(--border-subtle)] bg-[var(--bg-card)] text-xs uppercase tracking-wider text-[var(--text-secondary)]">
                <tr>
                  <th className="px-4 py-3">Reference</th>
                  <th className="px-4 py-3">Issue</th>
                  <th className="px-4 py-3">Department</th>
                  <th className="px-4 py-3">Priority</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {data.items.map((c) => (
                  <tr key={c.id} className="hover:bg-[var(--bg-card)]/60">
                    <td className="px-4 py-3 font-bold text-[var(--accent-primary)] whitespace-nowrap">
                      {c.reference_code}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-[var(--text-primary)]">{c.title}</p>
                      <p className="text-xs text-[var(--text-secondary)]">
                        {c.category} • {c.address}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-xs text-[var(--text-secondary)]">
                      {c.department ? c.department.name : 'Unassigned'}
                    </td>
                    <td className="px-4 py-3">
                      <Badge tone={getPriorityTone(c.priority)} className="capitalize">
                        {c.priority} ({c.priority_score})
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      <Badge tone={getStatusTone(c.status)}>{formatStatusLabel(c.status)}</Badge>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Button
                        variant="secondary"
                        size="sm"
                        leftIcon={<Eye className="h-3.5 w-3.5" />}
                        onClick={() => openModal(c)}
                      >
                        Manage
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {data.total_pages > 1 && (
            <div className="flex items-center justify-between border-t border-[var(--border-subtle)] px-4 py-3">
              <span className="text-xs text-[var(--text-secondary)]">
                Page {data.page} of {data.total_pages} ({data.total} total)
              </span>
              <div className="flex gap-2">
                <Button variant="secondary" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
                  Previous
                </Button>
                <Button variant="secondary" size="sm" disabled={page >= data.total_pages} onClick={() => setPage((p) => p + 1)}>
                  Next
                </Button>
              </div>
            </div>
          )}
        </Card>
      )}

      {/* Management Modal */}
      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected ? `Manage ${selected.reference_code}` : 'Manage Complaint'}
        maxWidthClass="max-w-3xl"
      >
        {selected && (
          <div className="max-h-[75vh] space-y-6 overflow-y-auto pr-1">
            {actionErr && (
              <div className="rounded-xl bg-[var(--status-danger-bg)] px-4 py-2.5 text-sm text-[var(--status-danger-text)]">
                {actionErr}
              </div>
            )}

            <div className="space-y-2">
              <h3 className="text-lg font-bold text-[var(--text-primary)]">{selected.title}</h3>
              <p className="text-sm text-[var(--text-secondary)]">{selected.description}</p>
              <p className="text-xs text-[var(--text-muted)]">
                Location: {selected.address}{' '}
                {selected.latitude && selected.longitude
                  ? `(${selected.latitude}, ${selected.longitude})`
                  : ''}
                {' • '}Reported: {formatDateTime(selected.created_at)}
              </p>
            </div>

            {resolveAssetUrl(selected.image_path) && (
              <img
                src={resolveAssetUrl(selected.image_path)!}
                alt={selected.title}
                className="max-h-60 w-full rounded-xl object-cover border border-[var(--border-subtle)]"
              />
            )}

            <div className="grid gap-4 md:grid-cols-2">
              {/* Assign Department */}
              <form onSubmit={handleAssign} className="space-y-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4">
                <h4 className="text-sm font-bold text-[var(--text-primary)]">Assign Department</h4>
                <Select
                  label="Department"
                  value={assignDeptId}
                  onChange={(e) => setAssignDeptId(e.target.value)}
                  options={departments.map((d) => ({ value: String(d.id), label: d.name }))}
                />
                <Input
                  label="Assignment Note"
                  placeholder="Optional instruction..."
                  value={assignNotes}
                  onChange={(e) => setAssignNotes(e.target.value)}
                />
                <Button type="submit" size="sm" isLoading={actionBusy}>
                  Assign Department
                </Button>
              </form>

              {/* Update Status */}
              <form onSubmit={handleStatusUpdate} className="space-y-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4">
                <h4 className="text-sm font-bold text-[var(--text-primary)]">Update Official Status</h4>
                <Select
                  label="Status"
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value as ComplaintStatus)}
                  options={[
                    { value: 'submitted', label: 'Submitted' },
                    { value: 'under_review', label: 'Under Review' },
                    { value: 'assigned', label: 'Assigned' },
                    { value: 'in_progress', label: 'In Progress' },
                    { value: 'resolved', label: 'Resolved' },
                    { value: 'rejected', label: 'Rejected' },
                  ]}
                />
                <Input
                  label="Official Update Message"
                  required
                  placeholder="e.g., Field crew dispatched..."
                  value={statusMsg}
                  onChange={(e) => setStatusMsg(e.target.value)}
                />
                <Textarea
                  label="Resolution Notes (Optional)"
                  placeholder="Details of work completed..."
                  value={resolutionNotes}
                  onChange={(e) => setResolutionNotes(e.target.value)}
                />
                <Button type="submit" size="sm" isLoading={actionBusy}>
                  Update Status
                </Button>
              </form>
            </div>

            {/* Priority Override */}
            <form onSubmit={handlePriorityOverride} className="space-y-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4">
              <h4 className="text-sm font-bold text-[var(--text-primary)]">
                Priority Override (Current: {selected.priority.toUpperCase()} • Score {selected.priority_score})
              </h4>
              <div className="grid gap-3 sm:grid-cols-2">
                <Select
                  label="Override Priority"
                  value={overridePrio}
                  onChange={(e) => setOverridePrio(e.target.value as PriorityLevel)}
                  options={[
                    { value: 'low', label: 'Low' },
                    { value: 'medium', label: 'Medium' },
                    { value: 'high', label: 'High' },
                    { value: 'critical', label: 'Critical' },
                  ]}
                />
                <Input
                  label="Recorded Reason"
                  required
                  placeholder="Reason for manual override..."
                  value={overrideReason}
                  onChange={(e) => setOverrideReason(e.target.value)}
                />
              </div>
              <Button type="submit" variant="secondary" size="sm" isLoading={actionBusy}>
                Save Priority Override
              </Button>
            </form>

            <div>
              <h4 className="mb-3 text-sm font-bold text-[var(--text-primary)]">History &amp; Timeline</h4>
              <StatusTimeline updates={selected.updates} />
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
