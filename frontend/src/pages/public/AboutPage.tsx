import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Building2, Cpu, Lock, MapPin, ShieldCheck } from 'lucide-react';
import { Button } from '../../components/common';
import { publicService, type PublicPlatformStats } from '../../services/publicService';

const DEPARTMENTS = [
  {
    code: 'DEPT-01',
    name: 'Road Maintenance',
    scope: 'Potholes, damaged asphalt, sunken manholes, footpaths, and street signage.',
  },
  {
    code: 'DEPT-02',
    name: 'Sanitation',
    scope: 'Garbage accumulation, missed collection, C&D debris, and public hygiene.',
  },
  {
    code: 'DEPT-03',
    name: 'Water Supply',
    scope: 'Potable pipeline leaks, burst mains, storm-drain silting, and waterlogging.',
  },
  {
    code: 'DEPT-04',
    name: 'Electricity',
    scope: 'Streetlight outages, feeder pillar faults, and high-mast illumination.',
  },
  {
    code: 'DEPT-05',
    name: 'Public Safety',
    scope: 'Exposed electrical boxes, broken railings, fallen trees, and urgent hazards.',
  },
];

const PILLARS = [
  {
    index: '01',
    icon: Lock,
    title: 'Privacy by Design',
    body: 'Public map and reference-tracking endpoints strip all personal identifiers (email, phone, account ID) and round coordinates to 3 decimal places (~110m radius).',
  },
  {
    index: '02',
    icon: ShieldCheck,
    title: 'Server-Enforced RBAC',
    body: 'Public registration exclusively provisions citizen accounts. Administrative triage, department routing, and priority overrides are strictly gated server-side via JWT roles.',
  },
  {
    index: '03',
    icon: Cpu,
    title: 'Honest, Advisory AI',
    body: 'Uploaded photos are optionally analysed by a pretrained Vision Transformer to suggest a category. Citizens always confirm or change the category; unconfigured inference never fakes scores.',
  },
  {
    index: '04',
    icon: MapPin,
    title: 'Open Civic Infrastructure',
    body: 'Built on OpenStreetMap, Leaflet, FastAPI, SQLAlchemy, and PostgreSQL with Alembic migrations—free of proprietary map lock-in and ready for transparent public deployment.',
  },
];

export function AboutPage() {
  const [stats, setStats] = useState<PublicPlatformStats | null>(null);

  useEffect(() => {
    publicService.getStats().then(setStats).catch(() => {});
  }, []);

  return (
    <div className="w-full">
      {/* Header Band */}
      <section className="border-b border-[var(--border-subtle)]" style={{ background: 'var(--bg-gradient-hero)' }}>
        <div className="page-shell py-12 lg:py-16 space-y-4">
          <p className="font-mono-tabular text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--accent-primary)]">
            About NagrikSetu
          </p>
          <h1 className="max-w-3xl text-3xl font-extrabold tracking-tight text-[var(--text-primary)] sm:text-4xl lg:text-5xl">
            A modern bridge between citizens and municipal operations.
          </h1>
          <p className="max-w-2xl text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
            NagrikSetu ("Citizen Bridge") replaces opaque, paper-heavy civic portals with an auditable,
            privacy-first urban intelligence platform—giving residents real-time visibility and giving
            municipal teams deterministic priority queues.
          </p>
        </div>
      </section>

      {/* Live Telemetry Strip */}
      {stats && (
        <section className="border-b border-[var(--border-subtle)] bg-[var(--bg-card)]/70">
          <div className="page-shell grid grid-cols-2 divide-y divide-[var(--border-subtle)] lg:grid-cols-4 lg:divide-x lg:divide-y-0">
            <div className="py-5 pr-4 lg:px-6 lg:first:pl-0">
              <p className="text-xs text-[var(--text-secondary)]">Total Reports Logged</p>
              <p className="font-mono-tabular mt-1 text-2xl font-bold text-[var(--text-primary)]">{stats.total_complaints}</p>
            </div>
            <div className="py-5 pl-4 lg:px-6">
              <p className="text-xs text-[var(--text-secondary)]">Active Civic Cases</p>
              <p className="font-mono-tabular mt-1 text-2xl font-bold text-[var(--text-primary)]">{stats.active_complaints}</p>
            </div>
            <div className="py-5 pr-4 lg:px-6">
              <p className="text-xs text-[var(--text-secondary)]">Verified Resolutions</p>
              <p className="font-mono-tabular mt-1 text-2xl font-bold text-[var(--text-primary)]">{stats.resolved_complaints}</p>
            </div>
            <div className="py-5 pl-4 lg:px-6">
              <p className="text-xs text-[var(--text-secondary)]">Municipal Departments</p>
              <p className="font-mono-tabular mt-1 text-2xl font-bold text-[var(--text-primary)]">{stats.departments_count}</p>
            </div>
          </div>
        </section>
      )}

      {/* Engineering & Governance Pillars */}
      <section className="page-shell py-12 lg:py-14 space-y-6">
        <div>
          <p className="font-mono-tabular text-[11px] font-semibold uppercase tracking-widest text-[var(--accent-primary)]">
            01 / Design &amp; Governance Principles
          </p>
          <h2 className="mt-1 text-2xl font-bold text-[var(--text-primary)]">
            Built for accountability, not theatre
          </h2>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          {PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div
                key={pillar.index}
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono-tabular text-xs font-semibold text-[var(--accent-primary)]">
                    {pillar.index}
                  </span>
                  <Icon className="h-4 w-4 text-[var(--accent-primary)]" />
                </div>
                <h3 className="text-base font-bold text-[var(--text-primary)]">{pillar.title}</h3>
                <p className="max-w-prose text-sm leading-relaxed text-[var(--text-secondary)]">
                  {pillar.body}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Municipal Department Directory */}
      <section className="border-t border-[var(--border-subtle)] bg-[var(--bg-card)]/50">
        <div className="page-shell py-12 lg:py-14 space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-mono-tabular text-[11px] font-semibold uppercase tracking-widest text-[var(--accent-primary)]">
                02 / Operations Routing
              </p>
              <h2 className="mt-1 flex items-center gap-2 text-2xl font-bold text-[var(--text-primary)]">
                <Building2 className="h-5 w-5 text-[var(--accent-primary)]" />
                <span>Municipal Department Directory</span>
              </h2>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <Link to="/how-it-works">
                <Button variant="secondary" size="sm" rightIcon={<ArrowRight className="h-3.5 w-3.5" />}>
                  System Architecture
                </Button>
              </Link>
              <Link to="/map">
                <Button variant="primary" size="sm" leftIcon={<MapPin className="h-3.5 w-3.5" />}>
                  Explore City Map
                </Button>
              </Link>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {DEPARTMENTS.map((dept) => (
              <div
                key={dept.code}
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4 space-y-2"
              >
                <span className="font-mono-tabular text-[11px] font-semibold text-[var(--accent-primary)]">
                  {dept.code}
                </span>
                <h3 className="text-sm font-bold text-[var(--text-primary)]">{dept.name}</h3>
                <p className="text-xs leading-relaxed text-[var(--text-secondary)]">{dept.scope}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
