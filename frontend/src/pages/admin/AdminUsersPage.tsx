import { useEffect, useState } from 'react';
import { Users } from 'lucide-react';
import { Badge, Card, EmptyState, Spinner } from '../../components/common';
import { adminService, type CitizenDirectoryItem } from '../../services/adminService';
import { formatDateTime } from '../../utils/formatters';

export function AdminUsersPage() {
  const [users, setUsers] = useState<CitizenDirectoryItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminService
      .getUsers()
      .then(setUsers)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner label="Loading citizen directory..." />;

  if (users.length === 0) {
    return (
      <EmptyState
        icon={<Users className="h-6 w-6" />}
        title="No registered citizens yet"
        description="Registered citizen accounts will appear here."
      />
    );
  }

  return (
    <Card variant="elevated" padding="none" className="overflow-hidden">
      {/* Mobile Card View (< md) */}
      <div className="divide-y divide-[var(--border-subtle)] md:hidden">
        {users.map((u) => (
          <div key={u.id} className="space-y-1.5 p-4">
            <div className="flex items-center justify-between gap-2">
              <p className="font-semibold text-[var(--text-primary)]">{u.full_name}</p>
              <Badge tone={u.is_active ? 'success' : 'neutral'}>
                {u.is_active ? 'Active' : 'Inactive'}
              </Badge>
            </div>
            <p className="text-xs text-[var(--text-secondary)]">{u.email}</p>
            <div className="flex items-center justify-between text-xs text-[var(--text-muted)] pt-1">
              <span>Complaints: <strong className="text-[var(--text-primary)]">{u.complaint_count}</strong></span>
              <span>{formatDateTime(u.created_at)}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Desktop Table View (md+) */}
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[var(--border-subtle)] bg-[var(--bg-card)] text-xs uppercase tracking-wider text-[var(--text-secondary)]">
            <tr>
              <th className="px-4 py-3">Citizen</th>
              <th className="px-4 py-3">Phone</th>
              <th className="px-4 py-3">Complaints</th>
              <th className="px-4 py-3">Joined</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-subtle)]">
            {users.map((u) => (
              <tr key={u.id} className="hover:bg-[var(--bg-card)]/60">
                <td className="px-4 py-3">
                  <p className="font-semibold text-[var(--text-primary)]">{u.full_name}</p>
                  <p className="text-xs text-[var(--text-secondary)]">{u.email}</p>
                </td>
                <td className="px-4 py-3 text-xs text-[var(--text-secondary)]">{u.phone || '—'}</td>
                <td className="px-4 py-3 font-semibold text-[var(--text-primary)]">{u.complaint_count}</td>
                <td className="px-4 py-3 text-xs text-[var(--text-muted)]">{formatDateTime(u.created_at)}</td>
                <td className="px-4 py-3">
                  <Badge tone={u.is_active ? 'success' : 'neutral'}>
                    {u.is_active ? 'Active' : 'Inactive'}
                  </Badge>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
