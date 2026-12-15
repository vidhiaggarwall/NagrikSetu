import type { BadgeTone } from '../components/common';
import type { ComplaintStatus, PriorityLevel } from '../types/complaint';

export function formatStatusLabel(status: string): string {
  return status
    .split('_')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

export function getStatusTone(status: ComplaintStatus | string): BadgeTone {
  switch (status) {
    case 'resolved':
      return 'success';
    case 'in_progress':
      return 'amethyst';
    case 'assigned':
    case 'under_review':
      return 'info';
    case 'rejected':
      return 'danger';
    default:
      return 'neutral';
  }
}

export function getPriorityTone(priority: PriorityLevel | string): BadgeTone {
  switch (priority) {
    case 'critical':
      return 'danger';
    case 'high':
      return 'warning';
    case 'medium':
      return 'amethyst';
    default:
      return 'neutral';
  }
}

export function formatDateTime(iso: string): string {
  try {
    return new Intl.DateTimeFormat('en-IN', {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}
