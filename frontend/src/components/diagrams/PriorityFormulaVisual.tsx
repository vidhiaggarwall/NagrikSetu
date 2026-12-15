import { Badge } from '../common';

const WEIGHTS = [
  {
    label: 'Reported Severity',
    max: 35,
    note: 'Low (10) · Medium (20) · High (28) · Critical (35)',
    color: 'var(--accent-primary)',
  },
  {
    label: 'Category & Safety Risk',
    max: 30,
    note: 'Public Safety (30) · Drainage (24) · Water (22) · Roads (20)',
    color: 'var(--accent-metallic)',
  },
  {
    label: 'Time Elapsed Escalation',
    max: 20,
    note: '+2 pts per 24h open (capped at 20 pts after 10 days)',
    color: 'var(--accent-champagne)',
  },
  {
    label: 'Nearby Duplicate Cluster',
    max: 15,
    note: '+5 pts per open same-category report within ~500m',
    color: '#2DA67A',
  },
];

const TIERS = [
  { name: 'Low', range: '0–34', tone: 'neutral' as const },
  { name: 'Medium', range: '35–54', tone: 'amethyst' as const },
  { name: 'High', range: '55–74', tone: 'warning' as const },
  { name: 'Critical', range: '75–100', tone: 'danger' as const },
];

export function PriorityFormulaVisual() {
  return (
    <div className="flex h-full flex-col justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-5 sm:p-6 space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="font-mono-tabular text-[11px] font-semibold uppercase tracking-widest text-[var(--accent-primary)]">
            02 / Priority Engine
          </p>
          <h3 className="mt-1 text-xl font-bold text-[var(--text-primary)]">
            Explainable 100-point scoring
          </h3>
        </div>
        <span className="font-mono-tabular text-[11px] text-[var(--text-muted)]">
          rule_based_v1
        </span>
      </div>

      <div className="space-y-4">
        {WEIGHTS.map((w) => (
          <div key={w.label} className="space-y-1.5">
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-sm font-semibold text-[var(--text-primary)]">{w.label}</span>
              <span className="font-mono-tabular text-xs font-semibold text-[var(--accent-primary)]">
                {w.max} pts
              </span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-secondary)]">
              <div
                className="h-full rounded-full"
                style={{ width: `${w.max}%`, backgroundColor: w.color }}
              />
            </div>
            <p className="text-xs text-[var(--text-muted)]">{w.note}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-2 border-t border-[var(--border-subtle)] pt-4 sm:grid-cols-4">
        {TIERS.map((tier) => (
          <div
            key={tier.name}
            className="flex items-center justify-between rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-2.5 py-2"
          >
            <Badge tone={tier.tone}>{tier.name}</Badge>
            <span className="font-mono-tabular text-xs font-semibold text-[var(--text-primary)]">
              {tier.range}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
