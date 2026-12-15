import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import type { PublicMapComplaint } from '../../services/publicService';
import { formatStatusLabel } from '../../utils/formatters';

interface CityMapProps {
  complaints: PublicMapComplaint[];
  selectedId?: number | null;
  onSelect?: (complaint: PublicMapComplaint) => void;
  heightClass?: string;
}

const PRIORITY_COLORS: Record<string, string> = {
  critical: '#E11D48',
  high: '#D97706',
  medium: '#9666BE',
  low: '#10B981',
};

export function CityMap({
  complaints,
  selectedId,
  onSelect,
  heightClass = 'h-[520px]',
}: CityMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || mapRef.current) return;

    const map = L.map(el, {
      center: [28.6139, 77.209],
      zoom: 12,
      zoomControl: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);

    const group = L.layerGroup().addTo(map);
    mapRef.current = map;
    layerGroupRef.current = group;

    return () => {
      map.remove();
      mapRef.current = null;
      layerGroupRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const group = layerGroupRef.current;
    if (!map || !group) return;

    group.clearLayers();

    if (complaints.length === 0) return;

    const bounds: L.LatLngExpression[] = [];

    complaints.forEach((item) => {
      const color = PRIORITY_COLORS[item.priority] || '#9666BE';
      const isSelected = item.id === selectedId;
      const marker = L.circleMarker([item.latitude, item.longitude], {
        radius: isSelected ? 11 : 8,
        fillColor: color,
        color: '#FFFFFF',
        weight: isSelected ? 3 : 2,
        opacity: 1,
        fillOpacity: 0.9,
      });

      marker.bindPopup(
        `<div style="min-width:180px">
          <div style="font-weight:700;font-size:12px;color:#6B3FA0">${item.reference_code}</div>
          <div style="font-weight:600;font-size:13px;margin-top:2px">${item.title}</div>
          <div style="font-size:11px;color:#555;margin-top:4px">${item.category} • ${formatStatusLabel(item.status)}</div>
        </div>`
      );

      marker.on('click', () => {
        if (onSelect) onSelect(item);
      });

      marker.addTo(group);
      bounds.push([item.latitude, item.longitude]);
    });

    if (bounds.length > 0 && !selectedId) {
      map.fitBounds(L.latLngBounds(bounds), { padding: [40, 40], maxZoom: 14 });
    }
  }, [complaints, selectedId, onSelect]);

  return (
    <div
      ref={containerRef}
      className={`w-full rounded-2xl border border-[var(--border-subtle)] overflow-hidden z-0 ${heightClass}`}
    />
  );
}
