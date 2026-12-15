import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  Clock,
  MapPin,
  Search,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { Badge, Button } from '../../components/common';
import { CivicArchitectureDiagram } from '../../components/diagrams/CivicArchitectureDiagram';
import { PriorityFormulaVisual } from '../../components/diagrams/PriorityFormulaVisual';
import { CitySkyline } from '../../components/landing/CitySkyline';
import { ParticleWave } from '../../components/landing/ParticleWave';
import {
  publicService,
  type PublicMapComplaint,
  type PublicPlatformStats,
} from '../../services/publicService';
import {
  formatDateTime,
  formatStatusLabel,
  getPriorityTone,
  getStatusTone,
} from '../../utils/formatters';

const DEPARTMENTS = [
  'Road Maintenance',
  'Sanitation',
  'Water Supply',
  'Electricity',
  'Public Safety',
];

const DEFAULT_METRICS = [
  { label: 'Municipal Departments', value: '05' },
  { label: 'Lifecycle Stages', value: '06' },
  { label: 'Priority Tiers', value: '04' },
  { label: 'Public PII Exposed', value: '0%' },
];

export function LandingPage() {
  const navigate = useNavigate();
  const [liveStats, setLiveStats] = useState<PublicPlatformStats | null>(null);
  const [recentIssues, setRecentIssues] = useState<PublicMapComplaint[]>([]);
  const [trackRef, setTrackRef] = useState('');

  useEffect(() => {
    publicService
      .getStats()
      .then(setLiveStats)
      .catch(() => {});
    publicService
      .getMapComplaints({})
      .then((items) => setRecentIssues(items.slice(0, 5)))
      .catch(() => {});
  }, []);

  const handleQuickTrack = (e: FormEvent) => {
    e.preventDefault();
    const clean = trackRef.trim().toUpperCase();
    navigate(clean ? `/track?ref=${encodeURIComponent(clean)}` : '/track');
  };

  const metrics = liveStats
    ? [
        { label: 'Total Reports Logged', value: String(liveStats.total_complaints) },
        { label: 'Active Civic Cases', value: String(liveStats.active_complaints) },
        { label: 'Issues Resolved', value: String(liveStats.resolved_complaints) },
        { label: 'Active Departments', value: String(liveStats.departments_count) },
      ]
    : DEFAULT_METRICS;

  return (
    <div className="w-full overflow-x-hidden">
      {/* BAND 1 — HERO: 45% Editorial Left / 55% Borderless 3D Particle Wave Right */}
      <section
        className="relative border-b border-[var(--border-subtle)]"
        style={{ background: 'var(--bg-gradient-hero)' }}
      >
        <div className="page-shell grid items-center gap-8 py-12 lg:grid-cols-12 lg:gap-10 lg:py-20">
          {/* Left Content */}
          <div className="relative z-10 space-y-6 lg:col-span-5">
            <p className="font-mono-tabular text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--accent-primary)]">
              Civic Intelligence Platform
            </p>

            <div className="space-y-3">
              <h1 className="text-4xl font-extrabold tracking-tight text-[var(--text-primary)] sm:text-5xl lg:text-6xl">
                NagrikSetu
              </h1>
              <p className="text-lg font-medium tracking-tight text-[var(--accent-primary)] sm:text-xl">
                Bridging Citizens. Building Better Cities.
              </p>
            </div>

            <p className="max-w-lg text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
              Report civic issues, track real-time progress and help build a cleaner, safer and smarter city
              with the power of AI.
            </p>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link to="/report" className="w-full sm:w-auto">
                <Button variant="primary" size="lg" rightIcon={<ArrowRight className="h-4 w-4" />} className="w-full sm:w-auto">
                  Report an Issue
                </Button>
              </Link>
              <Link to="/map" className="w-full sm:w-auto">
                <Button variant="secondary" size="lg" leftIcon={<MapPin className="h-4 w-4" />} className="w-full sm:w-auto">
                  Explore City Map
                </Button>
              </Link>
            </div>

            {/* Inline Reference Lookup */}
            <form
              onSubmit={handleQuickTrack}
              className="flex max-w-md flex-col gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/90 p-1.5 sm:flex-row sm:items-center"
            >
              <div className="flex flex-1 items-center gap-2 px-2.5">
                <Search className="h-4 w-4 shrink-0 text-[var(--text-muted)]" />
                <input
                  type="text"
                  aria-label="Track complaint by reference code"
                  placeholder="Reference code (NS-2026-00001)"
                  value={trackRef}
                  onChange={(e) => setTrackRef(e.target.value)}
                  className="font-mono-tabular h-9 w-full bg-transparent text-xs text-[var(--text-primary)] placeholder:font-sans placeholder:text-[var(--text-muted)] focus:outline-none sm:text-sm"
                />
              </div>
              <Button type="submit" variant="secondary" size="sm" className="w-full shrink-0 sm:w-auto">
                Track
              </Button>
            </form>
          </div>

          {/* Right 3D Visual Composition — Borderless organic blend */}
          <div className="relative h-[280px] sm:h-[380px] lg:col-span-7 lg:h-[500px]">
            <div className="hero-visual-mask relative h-full w-full overflow-hidden">
              <CitySkyline className="absolute bottom-2 left-0 right-0 w-full opacity-85" />
              <ParticleWave density="medium" className="h-full w-full" />
            </div>
          </div>
        </div>
      </section>

      {/* BAND 2 — ARCHITECTURAL TELEMETRY STRIP (Zero floating bubble cards) */}
      <section className="border-b border-[var(--border-subtle)] bg-[var(--bg-card)]/70">
        <div className="page-shell">
          <div className="grid grid-cols-2 divide-y divide-[var(--border-subtle)] lg:grid-cols-4 lg:divide-x lg:divide-y-0">
            {metrics.map((item) => (
              <div key={item.label} className="px-4 py-5 first:pl-0 last:pr-0 lg:px-6">
                <p className="text-xs font-medium text-[var(--text-secondary)]">{item.label}</p>
                <p className="font-mono-tabular mt-1 text-2xl font-bold text-[var(--text-primary)] sm:text-3xl">
                  {item.value}
                </p>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] py-3 text-xs text-[var(--text-muted)]">
            <span className="font-mono-tabular uppercase tracking-wider text-[11px] font-semibold text-[var(--text-secondary)]">
              Municipal Routing
            </span>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5">
              {DEPARTMENTS.map((dept) => (
                <span key={dept} className="text-xs font-medium text-[var(--text-secondary)]">
                  {dept}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* BAND 3 — INTERACTIVE SYSTEM ARCHITECTURE */}
      <section className="page-shell py-14">
        <CivicArchitectureDiagram />
      </section>

      {/* BAND 4 — PRIORITY SCORING + LIVE PUBLIC CIVIC FEED */}
      <section className="border-y border-[var(--border-subtle)] bg-[var(--bg-card)]/50">
        <div className="page-shell grid gap-6 py-14 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <PriorityFormulaVisual />
          </div>

          <div className="flex flex-col justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-5 sm:p-6 lg:col-span-6">
            <div className="space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-mono-tabular text-[11px] font-semibold uppercase tracking-widest text-[var(--accent-primary)]">
                    03 / Live Public Feed
                  </p>
                  <h3 className="mt-1 text-xl font-bold text-[var(--text-primary)]">
                    Recent geolocated reports
                  </h3>
                </div>
                <Link
                  to="/map"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent-primary)] hover:underline"
                >
                  Open City Map
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              {recentIssues.length === 0 ? (
                <div className="rounded-lg border border-dashed border-[var(--border-subtle)] bg-[var(--bg-card)] px-5 py-10 text-center">
                  <p className="text-sm font-semibold text-[var(--text-primary)]">
                    No geolocated complaints logged yet
                  </p>
                  <p className="mx-auto mt-1 max-w-sm text-xs leading-relaxed text-[var(--text-secondary)]">
                    Submitted reports with coordinates appear here and on the OpenStreetMap city map
                    with generalised locations and zero personal data.
                  </p>
                  <div className="mt-4">
                    <Link to="/report">
                      <Button variant="secondary" size="sm">Submit First Report</Button>
                    </Link>
                  </div>
                </div>
              ) : (
                <div className="divide-y divide-[var(--border-subtle)] border-t border-[var(--border-subtle)]">
                  {recentIssues.map((issue) => (
                    <Link
                      key={issue.id}
                      to={`/track?ref=${encodeURIComponent(issue.reference_code)}`}
                      className="flex flex-col justify-between gap-2 py-3 transition-colors hover:bg-[var(--bg-card)]/60 sm:flex-row sm:items-center -mx-2 px-2 rounded-lg"
                    >
                      <div className="min-w-0 space-y-0.5">
                        <div className="flex items-center gap-2">
                          <span className="font-mono-tabular text-xs font-semibold text-[var(--accent-primary)]">
                            {issue.reference_code}
                          </span>
                          <span className="truncate text-sm font-semibold text-[var(--text-primary)]">
                            {issue.title}
                          </span>
                        </div>
                        <p className="flex items-center gap-2 truncate text-xs text-[var(--text-muted)]">
                          <span className="truncate">{issue.area_label}</span>
                          <span>·</span>
                          <span className="inline-flex shrink-0 items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {formatDateTime(issue.created_at)}
                          </span>
                        </p>
                      </div>
                      <div className="flex shrink-0 items-center gap-1.5">
                        <Badge tone={getPriorityTone(issue.priority)} className="capitalize">
                          {issue.priority}
                        </Badge>
                        <Badge tone={getStatusTone(issue.status)}>
                          {formatStatusLabel(issue.status)}
                        </Badge>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <div className="mt-5 flex items-center justify-between border-t border-[var(--border-subtle)] pt-4 text-xs text-[var(--text-muted)]">
              <span>Coordinates rounded to ~110m for privacy</span>
              <Link to="/how-it-works" className="font-semibold text-[var(--accent-primary)] hover:underline">
                Read methodology →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* BAND 5 — ROLE PORTALS (Clean 2-Column Architectural Split) */}
      <section className="page-shell py-14">
        <div className="grid gap-6 md:grid-cols-2">
          <div className="flex flex-col justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6 sm:p-8 space-y-6">
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--accent-primary)]">
                <UserCheck className="h-4 w-4" />
                <span>For Residents</span>
              </div>
              <h2 className="text-2xl font-bold text-[var(--text-primary)]">
                Report issues in under a minute
              </h2>
              <p className="max-w-md text-sm leading-relaxed text-[var(--text-secondary)]">
                Upload photo evidence with optional AI category assistance, pin locations via GPS or address,
                and receive in-app notifications at every municipal handoff.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link to="/register">
                <Button variant="primary" rightIcon={<ArrowRight className="h-4 w-4" />}>
                  Create Citizen Account
                </Button>
              </Link>
              <Link to="/login">
                <Button variant="secondary">Sign In</Button>
              </Link>
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 sm:p-8 space-y-6">
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--accent-primary)]">
                <ShieldCheck className="h-4 w-4" />
                <span>For Municipal Teams</span>
              </div>
              <h2 className="text-2xl font-bold text-[var(--text-primary)]">
                Operations Command Centre
              </h2>
              <p className="max-w-md text-sm leading-relaxed text-[var(--text-secondary)]">
                Triage high-priority hazards, assign departments, log official resolution notes, override
                priority with audited reasons, and monitor SLA analytics.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link to="/admin/login">
                <Button variant="secondary" rightIcon={<ArrowRight className="h-4 w-4" />}>
                  Authority Sign In
                </Button>
              </Link>
              <Link to="/about">
                <Button variant="ghost">Privacy &amp; Security</Button>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
