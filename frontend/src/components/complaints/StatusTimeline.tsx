import { CheckCircle2, Clock } from 'lucide-react';
import { Badge } from '../common';
import type { ComplaintUpdateItem } from '../../types/complaint';
import { formatDateTime, formatStatusLabel, getStatusTone } from '../../utils/formatters';

interface StatusTimelineProps {
  updates: ComplaintUpdateItem[];
}

export function StatusTimeline({ updates }: StatusTimelineProps) {
  if (updates.length === 0) {
    return (
      <p className="text-sm text-[var(--text-muted)]">No status updates recorded yet.</p>
    );
  }

  return (
    <ol className="relative space-y-5 border-l-2 border-[var(--border-subtle)] pl-5">
      {updates.map((entry, idx) => {
        const isLatest = idx === updates.length - 1;
        return (
          <li key={entry.id} className="relative">
            <span
              className={`absolute -left-[27px] top-0.5 flex h-5 w-5 items-center justify-center rounded-full border ${
                isLatest
                  ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-[var(--text-on-accent)]'
                  : 'border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--accent-primary)]'
              }`}
            >
              {isLatest ? <CheckCircle2 className="h-3 w-3" /> : <Clock className="h-3 w-3" />}
            </span>

            <div className="flex flex-wrap items-center gap-2">
              <Badge tone={getStatusTone(entry.status)}>{formatStatusLabel(entry.status)}</Badge>
              {entry.department_name && (
                <Badge tone="neutral">{entry.department_name}</Badge>
              )}
              <span className="text-xs text-[var(--text-muted)]">
                {formatDateTime(entry.created_at)}
              </span>
            </div>

            <p className="mt-1.5 text-sm text-[var(--text-primary)]">{entry.message}</p>
          </li>
        );
      })}
    </ol>
  );
}
