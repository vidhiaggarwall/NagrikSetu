import { useEffect, useState } from 'react';
import { Badge, Card, Spinner } from '../../components/common';
import { CityMap } from '../../components/maps/CityMap';
import { adminService } from '../../services/adminService';
import type { PublicMapComplaint } from '../../services/publicService';
import { formatStatusLabel, getPriorityTone, getStatusTone } from '../../utils/formatters';

export function AdminMapPage() {
  const [markers, setMarkers] = useState<PublicMapComplaint[]>([]);
  const [selected, setSelected] = useState<PublicMapComplaint | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminService
      .getComplaints({ page: 1, page_size: 100 })
      .then((res) => {
        const mapped: PublicMapComplaint[] = res.items
          .filter((c) => c.latitude !== null && c.longitude !== null)
          .map((c) => ({
            id: c.id,
            reference_code: c.reference_code,
            title: c.title,
            category: c.category,
            status: c.status,
            priority: c.priority,
            area_label: c.address,
            latitude: c.latitude as number,
            longitude: c.longitude as number,
            department_name: c.department?.name || null,
            created_at: c.created_at,
          }));
        setMarkers(mapped);
        setSelected(mapped[0] || null);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner label="Loading operations map..." />;

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <div className="lg:col-span-8">
        <CityMap complaints={markers} selectedId={selected?.id} onSelect={setSelected} heightClass="h-[560px]" />
      </div>
      <Card variant="elevated" padding="md" className="lg:col-span-4 h-fit space-y-3">
        <h2 className="text-base font-bold text-[var(--text-primary)]">
          Selected Marker ({markers.length} geolocated)
        </h2>
        {selected ? (
          <div className="space-y-2">
            <div className="flex flex-wrap gap-2">
              <Badge tone="amethyst">{selected.reference_code}</Badge>
              <Badge tone={getPriorityTone(selected.priority)} className="capitalize">{selected.priority}</Badge>
              <Badge tone={getStatusTone(selected.status)}>{formatStatusLabel(selected.status)}</Badge>
            </div>
            <p className="font-bold text-[var(--text-primary)]">{selected.title}</p>
            <p className="text-xs text-[var(--text-secondary)]">{selected.area_label}</p>
            {selected.department_name && (
              <p className="text-xs text-[var(--text-muted)]">Department: {selected.department_name}</p>
            )}
          </div>
        ) : (
          <p className="text-sm text-[var(--text-muted)]">No geolocated complaints found.</p>
        )}
      </Card>
    </div>
  );
}
