import { useState } from 'react';
import { Camera, Cpu, Layers, Building2, CheckCircle2 } from 'lucide-react';

interface PipelineNode {
  id: string;
  step: string;
  title: string;
  subtitle: string;
  detail: string;
  spec: string;
  icon: typeof Camera;
}

const NODES: PipelineNode[] = [
  {
    id: 'capture',
    step: '01',
    title: 'Citizen Capture',
    subtitle: 'Photo + Geo + Context',
    detail:
      'Citizens submit issue title, description, optional GPS coordinates (or manual address), and verified JPEG/PNG/WebP photo evidence.',
    spec: 'Pillow header verification · 5 MB cap',
    icon: Camera,
  },
  {
    id: 'vision',
    step: '02',
    title: 'AI Vision Assist',
    subtitle: 'ViT-Base Advisory',
    detail:
      'Images are resized to 224×224 RGB and analysed by google/vit-base-patch16-224 when HF_API_TOKEN is configured. Manual selection always overrides.',
    spec: 'Threshold >= 0.35 · Advisory only',
    icon: Cpu,
  },
  {
    id: 'priority',
    step: '03',
    title: 'Priority Engine',
    subtitle: 'Explainable 0–100 Score',
    detail:
      'Deterministic formula weights reported severity, category risk, elapsed hours, and nearby open clusters within ~500m.',
    spec: 'Audited in priority_history',
    icon: Layers,
  },
  {
    id: 'routing',
    step: '04',
    title: 'Dept Routing',
    subtitle: '5 Municipal Teams',
    detail:
      'Administrators triage the queue and assign Road Maintenance, Sanitation, Water Supply, Electricity, or Public Safety.',
    spec: 'Server-side RBAC enforced',
    icon: Building2,
  },
  {
    id: 'closure',
    step: '05',
    title: 'Live Resolution',
    subtitle: 'Timeline & Alerts',
    detail:
      'Every status transition writes an immutable timeline entry and triggers an in-app citizen notification.',
    spec: 'Trackable via NS-YYYY-XXXXX',
    icon: CheckCircle2,
  },
];

export function CivicArchitectureDiagram() {
  const [activeId, setActiveId] = useState<string>('priority');
  const activeNode = NODES.find((n) => n.id === activeId) || NODES[0];

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono-tabular text-[11px] font-semibold uppercase tracking-widest text-[var(--accent-primary)]">
            01 / System Pipeline
          </p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight text-[var(--text-primary)]">
            End-to-end civic resolution architecture
          </h2>
        </div>
        <p className="text-xs text-[var(--text-muted)]">Select any stage to inspect technical guarantees</p>
      </div>

      {/* Connected Hairline Node Strip */}
      <div className="overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]">
        <div className="grid grid-cols-1 divide-y divide-[var(--border-subtle)] sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-5 lg:divide-x">
          {NODES.map((node) => {
            const Icon = node.icon;
            const isActive = node.id === activeId;
            return (
              <button
                key={node.id}
                type="button"
                onClick={() => setActiveId(node.id)}
                className={`relative flex flex-col justify-between p-4 text-left transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[var(--accent-soft)]'
                    : 'bg-transparent hover:bg-[var(--bg-card)]'
                }`}
              >
                {isActive && (
                  <span
                    className="absolute inset-x-0 top-0 h-0.5 bg-[var(--accent-primary)]"
                    aria-hidden="true"
                  />
                )}
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono-tabular text-xs font-semibold text-[var(--accent-primary)]">
                    {node.step}
                  </span>
                  <Icon
                    className={`h-4 w-4 ${
                      isActive ? 'text-[var(--accent-primary)]' : 'text-[var(--text-muted)]'
                    }`}
                  />
                </div>
                <div className="mt-4">
                  <p className="text-sm font-bold text-[var(--text-primary)]">{node.title}</p>
                  <p className="mt-0.5 text-xs text-[var(--text-secondary)]">{node.subtitle}</p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Specification Footer Bar */}
        <div className="flex flex-col justify-between gap-3 border-t border-[var(--border-subtle)] bg-[var(--bg-card)] px-4 py-3.5 sm:flex-row sm:items-center sm:px-5">
          <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:gap-3">
            <span className="font-mono-tabular text-xs font-semibold text-[var(--accent-primary)] shrink-0">
              STAGE {activeNode.step} · {activeNode.title.toUpperCase()}
            </span>
            <p className="text-xs leading-relaxed text-[var(--text-secondary)] sm:text-sm">
              {activeNode.detail}
            </p>
          </div>
          <span className="font-mono-tabular shrink-0 text-[11px] font-medium text-[var(--text-muted)]">
            {activeNode.spec}
          </span>
        </div>
      </div>
    </div>
  );
}
