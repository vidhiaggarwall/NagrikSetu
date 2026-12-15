import { useEffect, useState } from 'react';
import { MapPin, Search, Shield } from 'lucide-react';
import { Badge, Card, EmptyState, Input, Select, Spinner } from '../../components/common';
import { CityMap } from '../../components/maps/CityMap';
import { publicService, type PublicMapComplaint } from '../../services/publicService';
import { COMPLAINT_CATEGORIES } from '../../types/complaint';
import { formatDateTime, formatStatusLabel, getPriorityTone, getStatusTone } from '../../utils/formatters';

export function CityMapPage() {
  const [complaints, setComplaints] = useState<PublicMapComplaint[]>([]);
  const [selected, setSelected] = useState<PublicMapComplaint | null>(null);
  const [loading, setLoading] = useState(true);

  const [category, setCategory] = useState('');
  const [status, setStatus] = useState('');
  const [priority, setPriority] = useState('');
  const [days, setDays] = useState('');
  const [search, setSearch] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    publicService
      .getMapComplaints({ category, status, priority, days, search })
      .then((res) => {
        if (active) {
          setComplaints(res);
          setSelected((prev) => (prev ? res.find((r) => r.id === prev.id) || null : res[0] || null));
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [category, status, priority, days, search]);

  return (
    <div className="page-shell space-y-6 py-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[var(--accent-primary)]">
            OpenStreetMap • Privacy-Aware View
          </p>
          <h1 className="mt-1 text-3xl font-bold text-[var(--text-primary)]">Interactive City Map</h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Explore geolocated civic issues across the city. Personal citizen details are never exposed.
          </p>
        </div>
        <Badge tone="info" className="self-start sm:self-auto">
          <Shield className="h-3.5 w-3.5" />
          Coordinates generalised for privacy
        </Badge>
      </div>

      {/* Filters */}
      <Card variant="default" padding="md">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <div className="relative">
            <Input
              label="Location / Title"
              placeholder="Search area..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <Search className="pointer-events-none absolute right-3 top-9 h-4 w-4 text-[var(--text-muted)]" />
          </div>
          <Select
            label="Category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            options={[
              { value: '', label: 'All Categories' },
              ...COMPLAINT_CATEGORIES.map((c) => ({ value: c, label: c })),
            ]}
          />
          <Select
            label="Status"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            options={[
              { value: '', label: 'All Statuses' },
              { value: 'submitted', label: 'Submitted' },
              { value: 'under_review', label: 'Under Review' },
              { value: 'assigned', label: 'Assigned' },
              { value: 'in_progress', label: 'In Progress' },
              { value: 'resolved', label: 'Resolved' },
            ]}
          />
          <Select
            label="Priority"
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
            options={[
              { value: '', label: 'All Priorities' },
              { value: 'critical', label: 'Critical' },
              { value: 'high', label: 'High' },
              { value: 'medium', label: 'Medium' },
              { value: 'low', label: 'Low' },
            ]}
          />
          <Select
            label="Timeframe"
            value={days}
            onChange={(e) => setDays(e.target.value)}
            options={[
              { value: '', label: 'All Time' },
              { value: '7', label: 'Last 7 Days' },
              { value: '30', label: 'Last 30 Days' },
              { value: '90', label: 'Last 90 Days' },
            ]}
          />
        </div>
      </Card>

      {/* Map + Details Panel */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8">
          {loading ? (
            <Card variant="elevated" padding="lg">
              <Spinner label="Loading city map markers..." />
            </Card>
          ) : (
            <CityMap
              complaints={complaints}
              selectedId={selected?.id}
              onSelect={setSelected}
            />
          )}
        </div>

        <div className="lg:col-span-4 space-y-4">
          <Card variant="elevated" padding="md">
            <h2 className="text-base font-bold text-[var(--text-primary)]">
              Issue Details ({complaints.length} shown)
            </h2>
            {!selected ? (
              <div className="mt-4">
                <EmptyState
                  icon={<MapPin className="h-5 w-5" />}
                  title="No marker selected"
                  description={
                    complaints.length === 0
                      ? 'No geolocated complaints match the current filters.'
                      : 'Click any marker on the map to inspect its civic status.'
                  }
                />
              </div>
            ) : (
              <div className="mt-4 space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone="amethyst">{selected.reference_code}</Badge>
                  <Badge tone={getPriorityTone(selected.priority)} className="capitalize">
                    {selected.priority}
                  </Badge>
                  <Badge tone={getStatusTone(selected.status)}>
                    {formatStatusLabel(selected.status)}
                  </Badge>
                </div>
                <h3 className="text-lg font-bold text-[var(--text-primary)]">{selected.title}</h3>
                <p className="text-xs text-[var(--text-secondary)]">{selected.category}</p>
                <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-3 text-xs space-y-1">
                  <p className="font-semibold text-[var(--text-primary)]">Area: {selected.area_label}</p>
                  {selected.department_name && (
                    <p className="text-[var(--text-secondary)]">Department: {selected.department_name}</p>
                  )}
                  <p className="text-[var(--text-muted)]">Reported: {formatDateTime(selected.created_at)}</p>
                </div>
              </div>
            )}
          </Card>

          <Card variant="default" padding="md">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
              Priority Legend
            </h3>
            <div className="mt-3 grid grid-cols-2 gap-2 text-xs text-[var(--text-secondary)]">
              <span className="flex items-center gap-2">
                <span className="h-3 w-3 rounded-full bg-[#E11D48]" /> Critical
              </span>
              <span className="flex items-center gap-2">
                <span className="h-3 w-3 rounded-full bg-[#D97706]" /> High
              </span>
              <span className="flex items-center gap-2">
                <span className="h-3 w-3 rounded-full bg-[#9666BE]" /> Medium
              </span>
              <span className="flex items-center gap-2">
                <span className="h-3 w-3 rounded-full bg-[#10B981]" /> Low
              </span>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
