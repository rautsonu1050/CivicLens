import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { MapContainer, TileLayer, CircleMarker, Circle, Popup, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { ArrowRight, Flame, RefreshCw } from 'lucide-react';
import { PageHeader } from '../../components/common/PageHeader.jsx';
import { Card } from '../../components/common/Card.jsx';
import { Button } from '../../components/common/Button.jsx';
import { FilterDropdown } from '../../components/common/FilterDropdown.jsx';
import { StatusBadge } from '../../components/common/StatusBadge.jsx';
import { PriorityBadge } from '../../components/common/PriorityBadge.jsx';
import { ISSUE_CATEGORIES, getCategoryById } from '../../constants/categories.js';
import { PRIORITY_OPTIONS, getPriorityMeta } from '../../constants/priorities.js';
import { STATUS_OPTIONS } from '../../constants/statuses.js';
import { APP_CONFIG } from '../../constants/config.js';
import { incidentService } from '../../services/incidentService.js';
import { analyticsService } from '../../services/analyticsService.js';

function MapBoundsController({ points }) {
  const map = useMap();

  useEffect(() => {
    const valid = points.filter(
      (p) => typeof p.latitude === 'number' && typeof p.longitude === 'number'
    );
    if (!valid.length) return;

    if (valid.length === 1) {
      map.setView([valid[0].latitude, valid[0].longitude], 15, { animate: true });
      return;
    }

    const bounds = valid.map((p) => [p.latitude, p.longitude]);
    map.fitBounds(bounds, { padding: [45, 45], maxZoom: 15 });
  }, [map, points]);

  return null;
}

export function MapIntelligencePage() {
  const [incidents, setIncidents] = useState([]);
  const [hotspots, setHotspots] = useState([]);
  const [loading, setLoading] = useState(true);

  const [category, setCategory] = useState('all');
  const [priority, setPriority] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showHotspots, setShowHotspots] = useState(true);
  const [selected, setSelected] = useState(null);

  const loadMap = async () => {
    setLoading(true);
    const [incRes, hotRes] = await Promise.allSettled([
      incidentService.list({ limit: 100 }),
      analyticsService.getHotspots(),
    ]);

    if (incRes.status === 'fulfilled' && Array.isArray(incRes.value)) {
      const normalized = incRes.value.map((item) => ({
        ...item,
        id: item._id || item.id,
        latitude: item.latitude ?? item.lat,
        longitude: item.longitude ?? item.lng,
      }));
      setIncidents(normalized);
      if (normalized.length && !selected) setSelected(normalized[0]);
    }

    if (hotRes.status === 'fulfilled' && Array.isArray(hotRes.value)) {
      setHotspots(hotRes.value);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadMap();
  }, []);

  const points = useMemo(() => {
    return incidents.filter((i) => {
      if (typeof i.latitude !== 'number' || typeof i.longitude !== 'number') return false;
      if (category !== 'all' && i.category !== category) return false;
      const sev = i.severity || i.priority || 'medium';
      if (priority !== 'all' && sev !== priority) return false;
      if (statusFilter !== 'all' && i.status !== statusFilter) return false;
      return true;
    });
  }, [incidents, category, priority, statusFilter]);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Geospatial Intelligence"
        title="Map Intelligence"
        description={`Showing ${points.length} live civic incident pin${points.length === 1 ? '' : 's'} color-coded by severity.`}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant={showHotspots ? 'primary' : 'outline'}
              size="sm"
              leftIcon={Flame}
              onClick={() => setShowHotspots((v) => !v)}
            >
              Hotspots ({hotspots.length})
            </Button>
            <Button
              variant="outline"
              size="sm"
              leftIcon={RefreshCw}
              onClick={loadMap}
              disabled={loading}
            >
              Refresh
            </Button>
          </div>
        }
      />

      <Card padding="sm">
        <div className="flex flex-wrap gap-3">
          <FilterDropdown
            label="Category"
            value={category}
            onChange={setCategory}
            placeholder="All Categories"
            options={ISSUE_CATEGORIES.map((c) => ({ value: c.id, label: c.shortLabel }))}
          />
          <FilterDropdown
            label="Priority"
            value={priority}
            onChange={setPriority}
            placeholder="All Severities"
            options={PRIORITY_OPTIONS.map((p) => ({ value: p.id, label: p.label }))}
          />
          <FilterDropdown
            label="Status"
            value={statusFilter}
            onChange={setStatusFilter}
            placeholder="All Statuses"
            options={STATUS_OPTIONS.map((s) => ({ value: s.id, label: s.label }))}
          />
        </div>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <Card padding="none" className="lg:col-span-9 overflow-hidden">
          <div className="h-[540px] w-full">
            <MapContainer
              center={APP_CONFIG.defaultMapCenter}
              zoom={13}
              className="h-full w-full"
            >
              <TileLayer
                attribution="&copy; OpenStreetMap contributors"
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />

              <MapBoundsController points={points} />

              {/* Density Hotspot Rings */}
              {showHotspots &&
                hotspots.map((h, idx) => (
                  <Circle
                    key={`hot-${idx}`}
                    center={[h.latitude, h.longitude]}
                    radius={Math.min(700, 180 + h.count * 70)}
                    pathOptions={{
                      color: '#4F46E5',
                      fillColor: '#4F46E5',
                      fillOpacity: 0.12,
                      weight: 1.5,
                      dashArray: '4 4',
                    }}
                  >
                    <Popup>
                      <div className="space-y-1 text-xs">
                        <p className="font-bold text-[#0F172A]">Cluster Hotspot Zone</p>
                        <p className="text-[#475569]">
                          {h.count} total ({h.unresolvedCount} unresolved)
                        </p>
                        <p className="text-[#4F46E5] font-semibold">
                          Avg Priority: {h.avgPriority}
                        </p>
                      </div>
                    </Popup>
                  </Circle>
                ))}

              {/* Individual Incident Pins */}
              {points.map((item) => {
                const sev = item.severity || item.priority || 'medium';
                const color = getPriorityMeta(sev).dotColor;
                const score = item.priorityScore ?? item.score ?? 50;
                const votes = item.citizenConfirmationCount ?? item.confirmations ?? 0;

                return (
                  <CircleMarker
                    key={item.id || item.incidentId}
                    center={[item.latitude, item.longitude]}
                    radius={sev === 'critical' ? 12 : 9}
                    pathOptions={{ color, fillColor: color, fillOpacity: 0.82, weight: 2 }}
                    eventHandlers={{ click: () => setSelected(item) }}
                  >
                    <Popup>
                      <div className="space-y-1.5 min-w-[180px]">
                        <p className="text-[11px] font-mono text-[#64748B]">
                          {item.incidentId || item.id}
                        </p>
                        <p className="text-sm font-bold text-[#0F172A]">
                          {item.description || item.title || getCategoryById(item.category).label}
                        </p>
                        <p className="text-xs text-[#64748B]">
                          Score: {score} · {votes} votes
                        </p>
                        <Link
                          to={`/authority/incidents/${item._id || item.id}`}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#4F46E5] hover:underline"
                        >
                          Inspect incident <ArrowRight className="w-3 h-3" />
                        </Link>
                      </div>
                    </Popup>
                  </CircleMarker>
                );
              })}
            </MapContainer>
          </div>
        </Card>

        <div className="lg:col-span-3 space-y-4">
          <Card padding="sm" className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#64748B]">
              Severity Legend
            </h3>
            <div className="space-y-2">
              {PRIORITY_OPTIONS.map((p) => (
                <div key={p.id} className="flex items-center justify-between text-xs">
                  <span className="inline-flex items-center gap-2 text-[#334155]">
                    <span
                      className="w-2.5 h-2.5 rounded-full"
                      style={{ backgroundColor: p.dotColor }}
                    />
                    {p.label}
                  </span>
                  <span className="font-mono text-[#94A3B8]">
                    {p.minScore}–{p.maxScore}
                  </span>
                </div>
              ))}
            </div>
          </Card>

          {selected ? (
            <Card padding="sm" className="space-y-3">
              <p className="text-xs font-mono text-[#64748B]">
                {selected.incidentId || selected.id}
              </p>
              <h3 className="font-[Manrope] text-sm font-bold text-[#0F172A] leading-snug">
                {selected.description || selected.title || getCategoryById(selected.category).label}
              </h3>
              <p className="text-xs text-[#64748B]">
                {selected.location}
              </p>
              <div className="flex flex-wrap gap-2">
                <PriorityBadge
                  priority={selected.severity}
                  score={selected.priorityScore ?? selected.score}
                  showScore
                  size="sm"
                />
                <StatusBadge status={selected.status} size="sm" />
              </div>
              <p className="text-xs text-[#64748B]">
                {selected.citizenConfirmationCount ?? selected.confirmations ?? 0} citizen votes
              </p>
              <Link to={`/authority/incidents/${selected._id || selected.id}`} className="block pt-1">
                <Button variant="primary" size="sm" fullWidth rightIcon={ArrowRight}>
                  Inspect &amp; Dispatch
                </Button>
              </Link>
            </Card>
          ) : (
            <Card padding="sm">
              <p className="text-xs text-[#64748B]">
                Click any pin on the map to inspect its details and assign a department.
              </p>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}

export default MapIntelligencePage;