import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapContainer, TileLayer, CircleMarker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { ThumbsUp, MapPin } from 'lucide-react';
import { PageHeader } from '../../components/common/PageHeader.jsx';
import { Card } from '../../components/common/Card.jsx';
import { Button } from '../../components/common/Button.jsx';
import { FilterDropdown } from '../../components/common/FilterDropdown.jsx';
import { StatusBadge } from '../../components/common/StatusBadge.jsx';
import { PriorityBadge } from '../../components/common/PriorityBadge.jsx';
import { EmptyState } from '../../components/common/EmptyState.jsx';
import { LoadingSpinner } from '../../components/common/LoadingSpinner.jsx';
import { ISSUE_CATEGORIES, getCategoryById } from '../../constants/categories.js';
import { PRIORITY_OPTIONS, getPriorityMeta } from '../../constants/priorities.js';
import { APP_CONFIG } from '../../constants/config.js';
import { incidentService } from '../../services/incidentService.js';

function normalizeIssue(item) {
  const cat = getCategoryById(item.category);
  return {
    id: item.id || item._id,
    code: item.incidentId || item.id,
    title: item.title || cat.label,
    category: item.category,
    priority: item.severity || item.priority || 'medium',
    status: item.status || 'submitted',
    score: item.priorityScore ?? item.score ?? 50,
    lat: Number(item.latitude ?? item.lat ?? APP_CONFIG.defaultMapCenter[0]),
    lng: Number(item.longitude ?? item.lng ?? APP_CONFIG.defaultMapCenter[1]),
    address: item.location || item.address || 'Reported location',
    confirmations: item.citizenConfirmationCount ?? item.confirmations ?? 0,
  };
}

export function NearbyIssuesPage() {
  const navigate = useNavigate();
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [confirmingId, setConfirmingId] = useState('');
  const [confirmedIds, setConfirmedIds] = useState([]);
  const [category, setCategory] = useState('all');
  const [priority, setPriority] = useState('all');

  useEffect(() => {
    let active = true;
    setLoading(true);
    incidentService
      .getPublicMap()
      .then((rows) => {
        if (active) {
          setIssues(Array.isArray(rows) ? rows.map(normalizeIssue) : []);
        }
      })
      .catch((err) => {
        if (active) toast.error(err.message || 'Could not load nearby issues.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const visibleIssues = useMemo(() => {
    return issues.filter((item) => {
      if (category !== 'all' && item.category !== category) return false;
      if (priority !== 'all' && item.priority !== priority) return false;
      return true;
    });
  }, [issues, category, priority]);

  const handleConfirm = async (id) => {
    if (confirmedIds.includes(id) || confirmingId === id) return;
    setConfirmingId(id);
    try {
      const res = await incidentService.confirmPresence(id);
      const nextCount = res?.citizenConfirmationCount;
      setConfirmedIds((prev) => [...prev, id]);
      setIssues((prev) =>
        prev.map((item) =>
          item.id === id
            ? {
                ...item,
                confirmations:
                  typeof nextCount === 'number' ? nextCount : item.confirmations + 1,
              }
            : item
        )
      );
      toast.success('Thanks for confirming this issue is still present.');
    } catch (err) {
      if (err?.status === 409) {
        setConfirmedIds((prev) => [...prev, id]);
        toast.info('You have already confirmed this issue.');
      } else {
        toast.error(err.message || 'Could not confirm issue.');
      }
    } finally {
      setConfirmingId('');
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Citizen Map"
        title="Nearby Issues"
        description="Explore active city incidents and confirm issues in your area to raise priority."
        actions={
          <div className="flex flex-wrap gap-2">
            <FilterDropdown
              label="Category"
              value={category}
              onChange={setCategory}
              placeholder="All Categories"
              options={ISSUE_CATEGORIES.map((c) => ({ value: c.id, label: c.shortLabel }))}
            />
            <FilterDropdown
              label="Severity"
              value={priority}
              onChange={setPriority}
              placeholder="All Severities"
              options={PRIORITY_OPTIONS.map((p) => ({ value: p.id, label: p.label }))}
            />
          </div>
        }
      />

      {loading ? (
        <div className="py-16 flex justify-center">
          <LoadingSpinner size="lg" showLabel label="Loading nearby incidents map..." />
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <Card padding="none" className="lg:col-span-8 overflow-hidden">
            <div className="h-[460px] w-full">
              <MapContainer
                center={
                  visibleIssues[0]
                    ? [visibleIssues[0].lat, visibleIssues[0].lng]
                    : APP_CONFIG.defaultMapCenter
                }
                zoom={13}
                className="h-full w-full"
              >
                <TileLayer
                  attribution="&copy; OpenStreetMap contributors"
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                {visibleIssues.map((issue) => {
                  const color = getPriorityMeta(issue.priority).dotColor;
                  return (
                    <CircleMarker
                      key={issue.id}
                      center={[issue.lat, issue.lng]}
                      radius={10}
                      pathOptions={{ color, fillColor: color, fillOpacity: 0.78, weight: 2 }}
                    >
                      <Popup>
                        <div className="min-w-[180px] space-y-1.5">
                          <p className="text-xs font-mono text-[#64748B]">{issue.code}</p>
                          <p className="text-sm font-bold text-[#0F172A]">{issue.title}</p>
                          <p className="text-xs text-[#64748B]">{issue.address}</p>
                          <p className="text-xs text-[#334155]">
                            {getCategoryById(issue.category).shortLabel} · {issue.confirmations} confirmations
                          </p>
                        </div>
                      </Popup>
                    </CircleMarker>
                  );
                })}
              </MapContainer>
            </div>
          </Card>

          <div className="lg:col-span-4 space-y-3 max-h-[460px] overflow-y-auto pr-1">
            {visibleIssues.length === 0 ? (
              <EmptyState
                title="No nearby issues found"
                description="Try clearing your filters or report a new civic problem."
                actionLabel="Report an Issue"
                onAction={() => navigate('/citizen/report')}
              />
            ) : (
              visibleIssues.map((issue, idx) => {
                const alreadyConfirmed = confirmedIds.includes(issue.id);
                return (
                  <motion.div
                    key={issue.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.25, delay: Math.min(idx * 0.04, 0.2) }}
                  >
                    <Card padding="sm" className="space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-[11px] font-mono text-[#64748B]">{issue.code}</p>
                          <h3 className="text-sm font-bold text-[#0F172A]">{issue.title}</h3>
                        </div>
                        <PriorityBadge priority={issue.priority} size="sm" />
                      </div>

                      <div className="flex items-center gap-1.5 text-xs text-[#64748B]">
                        <MapPin className="w-3.5 h-3.5 text-[#4F46E5] shrink-0" aria-hidden="true" />
                        <span className="truncate">{issue.address}</span>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <StatusBadge status={issue.status} size="sm" />
                      </div>

                      <Button
                        size="sm"
                        fullWidth
                        variant={alreadyConfirmed ? 'secondary' : 'outline'}
                        leftIcon={ThumbsUp}
                        isLoading={confirmingId === issue.id}
                        disabled={alreadyConfirmed}
                        onClick={() => handleConfirm(issue.id)}
                      >
                        {alreadyConfirmed
                          ? `Confirmed (${issue.confirmations})`
                          : `Still present (${issue.confirmations})`}
                      </Button>
                    </Card>
                  </motion.div>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default NearbyIssuesPage;