import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, FilePlus2, MapPin, ShieldAlert } from 'lucide-react';
import { Badge, Button, Card } from '../../components/common';
import { CivicArchitectureDiagram } from '../../components/diagrams/CivicArchitectureDiagram';
import { PriorityFormulaVisual } from '../../components/diagrams/PriorityFormulaVisual';

const LIFECYCLE_DETAILS = [
  { stage: 'Submitted', desc: 'Complaint logged with unique reference code NS-YYYY-XXXXX and initial priority.' },
  { stage: 'Under Review', desc: 'Municipal triage team inspects photo evidence, location, and severity.' },
  { stage: 'Assigned', desc: 'Routed to one of the 5 specialised municipal departments with audit record.' },
  { stage: 'In Progress', desc: 'Field crew dispatched; official progress updates pushed to citizen.' },
  { stage: 'Resolved', desc: 'Work completed with resolution notes and timestamp for SLA analytics.' },
  { stage: 'Rejected', desc: 'Duplicate or invalid report closed with an explicit official explanation.' },
];

export function HowItWorksPage() {
  return (
    <div className="page-shell space-y-8 py-8">
      <div className="flex flex-col justify-between gap-4 border-b border-[var(--border-subtle)] pb-6 lg:flex-row lg:items-end">
        <div className="max-w-3xl">
          <p className="text-xs font-bold uppercase tracking-wider text-[var(--accent-primary)]">
            System Architecture &amp; Methodology
          </p>
          <h1 className="mt-1 text-3xl font-extrabold text-[var(--text-primary)] sm:text-4xl">
            How NagrikSetu Works
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
            Every report moves through an auditable, privacy-preserving pipeline combining optional computer
            vision assistance, transparent rule-based scoring, and municipal department accountability.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Link to="/report">
            <Button variant="primary" size="sm" leftIcon={<FilePlus2 className="h-4 w-4" />}>
              Report an Issue
            </Button>
          </Link>
          <Link to="/track">
            <Button variant="secondary" size="sm" rightIcon={<ArrowRight className="h-4 w-4" />}>
              Track Reference
            </Button>
          </Link>
        </div>
      </div>

      {/* Interactive 5-Stage Architecture Diagram */}
      <CivicArchitectureDiagram />

      {/* Priority Formula + AI Transparency */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <PriorityFormulaVisual />
        </div>

        <Card variant="elevated" padding="lg" className="lg:col-span-5 flex flex-col justify-between space-y-5">
          <div className="space-y-3">
            <Badge tone="info">AI Model Boundaries</Badge>
            <h2 className="text-xl font-bold text-[var(--text-primary)]">
              Honest, Human-in-the-Loop AI
            </h2>
            <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
              NagrikSetu uses a pretrained Vision Transformer (<code>google/vit-base-patch16-224</code>)
              strictly as an advisory category assistant—never as an autonomous decision-maker.
            </p>
            <ul className="space-y-2.5 text-sm text-[var(--text-secondary)]">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-primary)]" />
                <span>Predictions below 35% confidence are marked uncertain.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-primary)]" />
                <span>Manual category selection is always available and takes precedence.</span>
              </li>
              <li className="flex items-start gap-2">
                <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-primary)]" />
                <span>If the inference token is unconfigured, the API reports it honestly without fake scores.</span>
              </li>
            </ul>
          </div>
          <Link to="/map">
            <Button variant="outline" size="sm" leftIcon={<MapPin className="h-4 w-4" />}>
              Explore Live City Map
            </Button>
          </Link>
        </Card>
      </div>

      {/* 6-Stage State Machine */}
      <Card variant="default" padding="lg" className="space-y-4">
        <h2 className="text-lg font-bold text-[var(--text-primary)]">
          6-Stage Audited Complaint Lifecycle
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {LIFECYCLE_DETAILS.map((item, idx) => (
            <div
              key={item.stage}
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4 space-y-1.5"
            >
              <div className="flex items-center justify-between">
                <Badge tone={item.stage === 'Resolved' ? 'success' : item.stage === 'Rejected' ? 'danger' : 'amethyst'}>
                  {item.stage}
                </Badge>
                <span className="text-xs font-bold text-[var(--text-muted)]">0{idx + 1}</span>
              </div>
              <p className="text-xs leading-relaxed text-[var(--text-secondary)]">{item.desc}</p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
