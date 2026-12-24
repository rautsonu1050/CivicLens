import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { toast } from 'sonner';
import { MapContainer, TileLayer, CircleMarker } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import {
  ArrowLeft,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Users,
  FileText,
  Sparkles,
  CheckCircle2,
  Clock,
  Save,
  ExternalLink,
  MessageSquare,
  Maximize2,
  Calendar,
  Flame,
  Map as MapIcon,
  Navigation,
  Copy,
} from 'lucide-react';
import { PageHeader } from '../../components/common/PageHeader.jsx';
import { Card } from '../../components/common/Card.jsx';
import { Button } from '../../components/common/Button.jsx';
import { Modal } from '../../components/common/Modal.jsx';
import { StatusBadge } from '../../components/common/StatusBadge.jsx';
import { PriorityBadge } from '../../components/common/PriorityBadge.jsx';
import { Select } from '../../components/common/Select.jsx';
import { LoadingSpinner } from '../../components/common/LoadingSpinner.jsx';
import { STATUS_OPTIONS } from '../../constants/statuses.js';
import { getCategoryById } from '../../constants/categories.js';
import { incidentService } from '../../services/incidentService.js';
import { departmentService } from '../../services/departmentService.js';

const LIFECYCLE_STEPS = [
  { id: 'submitted', label: 'Submitted' },
  { id: 'under_review', label: 'Under Review' },
  { id: 'assigned', label: 'Assigned' },
  { id: 'in_progress', label: 'In Progress' },
  { id: 'resolved', label: 'Resolved' },
];

const QUICK_NOTES = [
  'Inspection team dispatched to location.',
  'Repair crew is currently working on site.',
  'Issue fixed and verified on site.',
  'Scheduled for routine maintenance.',
];

export function IncidentDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [incident, setIncident] = useState(null);
  const [queue, setQueue] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeMediaIdx, setActiveMediaIdx] = useState(0);
  const [zoomOpen, setZoomOpen] = useState(false);

  const [status, setStatus] = useState('submitted');
  const [departmentId, setDepartmentId] = useState('');
  const [comment, setComment] = useState('');

  const loadIncident = useCallback(async () => {
    setLoading(true);
    setActiveMediaIdx(0);
    try {
      const [incData, deptRes, queueRes] = await Promise.allSettled([
        incidentService.getById(id),
        departmentService.list(),
        incidentService.list({ limit: 50 }),
      ]);

      if (incData.status === 'fulfilled' && incData.value) {
        setIncident(incData.value);
        setStatus(incData.value.status || 'submitted');
        setDepartmentId(incData.value.assignedDepartment?._id || '');
      } else {
        setIncident(null);
      }

      if (deptRes.status === 'fulfilled' && Array.isArray(deptRes.value)) {
        setDepartments(deptRes.value);
      }

      if (queueRes.status === 'fulfilled' && Array.isArray(queueRes.value)) {
        setQueue(queueRes.value);
      }
    } catch (err) {
      toast.error(err.message || 'Unable to load incident.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadIncident();
  }, [loadIncident]);

  const { currentIdx, prevIncident, nextIncident } = useMemo(() => {
    if (!incident || !queue.length) {
      return { currentIdx: -1, prevIncident: null, nextIncident: null };
    }
    const idx = queue.findIndex(
      (item) =>
        item._id === incident._id ||
        item.id === incident._id ||
        item.incidentId === incident.incidentId
    );
    return {
      currentIdx: idx,
      prevIncident: idx > 0 ? queue[idx - 1] : null,
      nextIncident: idx >= 0 && idx < queue.length - 1 ? queue[idx + 1] : null,
    };
  }, [incident, queue]);

  const mediaItems = useMemo(() => {
    if (!incident) return [];
    const seen = new Set();
    const list = [];

    const pushMedia = (url, type = 'image') => {
      if (!url || seen.has(url)) return;
      seen.add(url);
      const isVideo = type === 'video' || /\.(mp4|webm|mov)(\?|$)/i.test(url);
      list.push({ url, type: isVideo ? 'video' : 'image' });
    };

    (incident.evidenceImages || []).forEach((m) => pushMedia(m.url, 'image'));
    (incident.relatedReports || []).forEach((rpt) => {
      (rpt.media || []).forEach((m) => pushMedia(m.url, m.type));
      pushMedia(rpt.imageUrl, 'image');
      pushMedia(rpt.videoUrl, 'video');
    });

    return list;
  }, [incident]);

  const aiInsight = useMemo(() => {
    const rpt = (incident?.relatedReports || []).find(
      (r) => r.aiAnalysis && r.aiAnalysis.status === 'completed'
    );
    return rpt?.aiAnalysis || null;
  }, [incident]);

  const persistUpdates = async () => {
    if (!incident) return false;
    const targetId = incident._id || incident.id;
    const currentDeptId = incident.assignedDepartment?._id || '';
    const trimmedComment = comment.trim();

    const hasChanges =
      status !== incident.status ||
      departmentId !== currentDeptId ||
      trimmedComment.length >= 2;

    if (!hasChanges) return 'no_changes';

    let latest = incident;

    if (departmentId && departmentId !== currentDeptId) {
      latest = await incidentService.assignDepartment(targetId, {
        departmentId,
        note: trimmedComment || undefined,
      });
    }

    if (status !== incident.status) {
      latest = await incidentService.updateStatus(targetId, {
        status,
        note: trimmedComment || undefined,
      });
    }

    if (trimmedComment.length >= 2) {
      latest = await incidentService.addComment(targetId, { text: trimmedComment });
    }

    setIncident(latest);
    setStatus(latest.status);
    setDepartmentId(latest.assignedDepartment?._id || '');
    setComment('');
    return 'saved';
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const outcome = await persistUpdates();
      if (outcome === 'no_changes') {
        toast.info('Change status, team, or add a note before saving.');
      } else if (outcome === 'saved') {
        toast.success('Incident updated & citizen notified.');
      }
    } catch (err) {
      toast.error(err.message || 'Failed to update incident.');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveAndNext = async () => {
    if (!nextIncident) return;
    setSaving(true);
    try {
      const outcome = await persistUpdates();
      if (outcome === 'saved') {
        toast.success('Saved! Moving to next incident.');
      }
      navigate(`/authority/incidents/${nextIncident._id || nextIncident.id}`);
    } catch (err) {
      toast.error(err.message || 'Failed to save update.');
    } finally {
      setSaving(false);
    }
  };

  const handleCopyCoords = async () => {
    if (!incident) return;
    const coords = `${Number(incident.latitude).toFixed(6)}, ${Number(incident.longitude).toFixed(6)}`;
    try {
      await navigator.clipboard.writeText(coords);
      toast.success(`Copied GPS: ${coords}`);
    } catch {
      toast.info(`GPS: ${coords}`);
    }
  };

  if (loading) {
    return <LoadingSpinner fullScreen label="Loading incident details..." />;
  }

  if (!incident) {
    return (
      <div className="space-y-4 max-w-4xl">
        <PageHeader
          eyebrow="Incident Details"
          title="Incident Not Found"
          actions={
            <Link to="/authority/incidents">
              <Button variant="primary" size="md" leftIcon={ArrowLeft}>
                Back to All Incidents
              </Button>
            </Link>
          }
        />
      </div>
    );
  }

  const category = getCategoryById(incident.category);
  const roundedScore =
    typeof incident.priorityScore === 'number' ? Math.round(incident.priorityScore) : undefined;
  const activeMedia = mediaItems[activeMediaIdx] || mediaItems[0];
  const auditEntries = [...(incident.auditLog || [])].reverse();
  const officialComments = [...(incident.comments || [])].reverse();

  const currentStepIdx = LIFECYCLE_STEPS.findIndex((s) => s.id === incident.status);
  const isRejected = incident.status === 'rejected';
  const aiConfPct = aiInsight
    ? aiInsight.confidence <= 1
      ? Math.round(aiInsight.confidence * 100)
      : Math.round(aiInsight.confidence)
    : null;
  const aiDetectedCat = aiInsight?.detectedCategory
    ? getCategoryById(aiInsight.detectedCategory)
    : null;

  const hasCoords =
    typeof incident.latitude === 'number' && typeof incident.longitude === 'number';
  const pinColor =
    incident.severity === 'critical'
      ? '#DC2626'
      : incident.severity === 'high'
      ? '#D97706'
      : '#4F46E5';

  return (
    <div className="space-y-5 max-w-6xl">
      {/* Top Easy-Navigate Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white border border-[#E5E9F2] px-4 py-3 shadow-[0_2px_10px_rgba(15,23,42,0.03)]">
        <div className="flex flex-wrap items-center gap-2">
          <Link to="/authority/incidents">
            <Button
              variant="outline"
              size="sm"
              leftIcon={ArrowLeft}
              className="border-[#C7D2FE] bg-[#EEF2FF] text-[#4F46E5] hover:bg-[#E0E7FF] font-semibold"
            >
              All Incidents
            </Button>
          </Link>
          <Link to="/authority/priority-queue">
            <Button variant="outline" size="sm" leftIcon={Flame}>
              Priority Queue
            </Button>
          </Link>
          <Link to="/authority/map">
            <Button variant="outline" size="sm" leftIcon={MapIcon}>
              City Map
            </Button>
          </Link>
        </div>

        {/* Prev / Next Incident Stepper */}
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            leftIcon={ChevronLeft}
            disabled={!prevIncident}
            onClick={() =>
              prevIncident && navigate(`/authority/incidents/${prevIncident._id || prevIncident.id}`)
            }
          >
            Previous
          </Button>
          {currentIdx >= 0 && (
            <span className="px-2.5 py-1 rounded-lg bg-[#F8FAFC] border border-[#E5E9F2] text-xs font-semibold text-[#475569] tabular-nums">
              {currentIdx + 1} / {queue.length}
            </span>
          )}
          <Button
            variant="primary"
            size="sm"
            rightIcon={ChevronRight}
            disabled={!nextIncident}
            onClick={() =>
              nextIncident && navigate(`/authority/incidents/${nextIncident._id || nextIncident.id}`)
            }
          >
            Next Incident
          </Button>
        </div>
      </div>

      <PageHeader
        eyebrow="Incident Details"
        title={`${incident.incidentId} · ${category.label}`}
        description={`Reported ${
          incident.createdAt ? new Date(incident.createdAt).toLocaleString() : 'recently'
        } · ${incident.location}`}
      />

      {/* Visual Lifecycle Stepper */}
      <Card padding="sm">
        {isRejected ? (
          <div className="flex items-center justify-between gap-3 px-2 py-1 text-xs">
            <span className="font-semibold text-[#DC2626]">
              This incident was marked as Rejected / Closed.
            </span>
            <StatusBadge status="rejected" size="sm" />
          </div>
        ) : (
          <div className="grid grid-cols-5 gap-2">
            {LIFECYCLE_STEPS.map((step, idx) => {
              const completed = currentStepIdx >= idx;
              const isCurrent = currentStepIdx === idx;
              return (
                <div key={step.id} className="space-y-1.5">
                  <div
                    className={`h-2 rounded-full transition-colors ${
                      completed ? 'bg-[#4F46E5]' : 'bg-[#E2E8F0]'
                    }`}
                  />
                  <p
                    className={`text-[11px] text-center truncate font-semibold ${
                      isCurrent
                        ? 'text-[#4F46E5]'
                        : completed
                        ? 'text-[#0F172A]'
                        : 'text-[#94A3B8]'
                    }`}
                  >
                    {step.label}
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Evidence + AI Insight + Map + Comments + Timeline */}
        <div className="lg:col-span-7 space-y-6">
          <Card className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <PriorityBadge priority={incident.severity} score={roundedScore} showScore />
              <StatusBadge status={incident.status} />
              <span className="inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full bg-[#F1F5F9] text-[#334155]">
                <Users className="w-3.5 h-3.5 text-[#4F46E5]" aria-hidden="true" />
                {incident.citizenConfirmationCount ?? 0} votes
              </span>
              <span className="inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full bg-[#F1F5F9] text-[#334155]">
                <FileText className="w-3.5 h-3.5 text-[#D97706]" aria-hidden="true" />
                {incident.relatedReports?.length || 1} report(s)
              </span>
            </div>

            <div className="relative rounded-2xl bg-[#F8FAFC] border border-[#E5E9F2] overflow-hidden">
              {activeMedia ? (
                activeMedia.type === 'video' ? (
                  <video
                    src={activeMedia.url}
                    controls
                    className="w-full max-h-[380px] object-contain bg-[#0F172A]"
                  />
                ) : (
                  <div className="relative group">
                    <img
                      src={activeMedia.url}
                      alt="Incident evidence"
                      onClick={() => setZoomOpen(true)}
                      className="w-full max-h-[380px] object-cover cursor-zoom-in"
                    />
                    <button
                      type="button"
                      onClick={() => setZoomOpen(true)}
                      className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#0F172A]/80 text-white text-xs font-semibold backdrop-blur-xs hover:bg-[#0F172A] transition-colors cursor-pointer"
                    >
                      <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
                      Full Size
                    </button>
                  </div>
                )
              ) : (
                <div className="py-14 text-center text-xs text-[#64748B]">
                  No photo or video attached to this incident.
                </div>
              )}
            </div>

            {mediaItems.length > 1 && (
              <div className="flex gap-2 overflow-x-auto pb-1">
                {mediaItems.map((m, idx) => (
                  <button
                    key={m.url}
                    type="button"
                    onClick={() => setActiveMediaIdx(idx)}
                    className={`w-16 h-12 rounded-xl overflow-hidden border-2 shrink-0 cursor-pointer ${
                      idx === activeMediaIdx
                        ? 'border-[#4F46E5]'
                        : 'border-[#E5E9F2] opacity-75 hover:opacity-100'
                    }`}
                  >
                    {m.type === 'video' ? (
                      <div className="w-full h-full bg-[#0F172A] text-white text-[10px] font-bold flex items-center justify-center">
                        VIDEO
                      </div>
                    ) : (
                      <img src={m.url} alt="" className="w-full h-full object-cover" />
                    )}
                  </button>
                ))}
              </div>
            )}

            <div className="rounded-xl bg-[#F8FAFC] border border-[#E5E9F2] p-4 space-y-1.5">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                Citizen Description
              </p>
              <p className="text-sm text-[#0F172A] leading-relaxed">{incident.description}</p>
            </div>

            {/* Upgraded Location Card & Visible Google Maps Button */}
            <div className="rounded-xl border border-[#E5E9F2] overflow-hidden">
              <div className="px-4 py-3 bg-[#F8FAFC] border-b border-[#E5E9F2] flex flex-wrap items-center justify-between gap-2.5">
                <div className="min-w-0">
                  <p className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0F172A]">
                    <MapPin className="w-4 h-4 text-[#4F46E5] shrink-0" aria-hidden="true" />
                    <span className="truncate">{incident.location}</span>
                  </p>
                  {hasCoords && (
                    <p className="text-[11px] font-mono text-[#64748B] pl-5.5 mt-0.5">
                      {Number(incident.latitude).toFixed(5)}, {Number(incident.longitude).toFixed(5)}
                    </p>
                  )}
                </div>

                {hasCoords && (
                  <div className="flex items-center gap-2 shrink-0">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      leftIcon={Copy}
                      onClick={handleCopyCoords}
                      className="bg-white"
                    >
                      Copy GPS
                    </Button>
                    <a
                      href={`https://www.google.com/maps?q=${incident.latitude},${incident.longitude}`}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        leftIcon={Navigation}
                        rightIcon={ExternalLink}
                        className="border-[#C7D2FE] bg-[#EEF2FF] text-[#4F46E5] hover:bg-[#E0E7FF] font-semibold"
                      >
                        Open in Google Maps
                      </Button>
                    </a>
                  </div>
                )}
              </div>

              {hasCoords && (
                <div className="h-44 w-full">
                  <MapContainer
                    key={`${incident.latitude}-${incident.longitude}`}
                    center={[incident.latitude, incident.longitude]}
                    zoom={15}
                    scrollWheelZoom={false}
                    className="h-full w-full"
                  >
                    <TileLayer
                      attribution="&copy; OpenStreetMap contributors"
                      url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    />
                    <CircleMarker
                      center={[incident.latitude, incident.longitude]}
                      radius={11}
                      pathOptions={{
                        color: '#FFFFFF',
                        weight: 3,
                        fillColor: pinColor,
                        fillOpacity: 0.95,
                      }}
                    />
                  </MapContainer>
                </div>
              )}
            </div>
          </Card>

          {aiInsight && (
            <Card className="space-y-3 bg-gradient-to-br from-[#F5F7FF] to-white border-[#E0E7FF]">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-[Manrope] text-sm font-bold text-[#0F172A] flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[#4F46E5]" aria-hidden="true" />
                  AI Vision Assessment
                </h2>
                {aiConfPct !== null && (
                  <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-[#E0E7FF] text-[#4F46E5] tabular-nums">
                    {aiConfPct}% confidence
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="rounded-xl bg-white border border-[#E5E9F2] p-3">
                  <p className="text-[#64748B]">AI Detected Issue</p>
                  <p className="font-bold text-[#0F172A] mt-0.5">
                    {aiDetectedCat ? aiDetectedCat.label : category.label}
                  </p>
                </div>
                <div className="rounded-xl bg-white border border-[#E5E9F2] p-3">
                  <p className="text-[#64748B]">Visual Severity</p>
                  <p className="font-bold text-[#0F172A] capitalize mt-0.5">
                    {aiInsight.severity || incident.severity || 'Medium'}
                  </p>
                </div>
              </div>

              {aiInsight.explanation && (
                <p className="text-xs text-[#475569] leading-relaxed">{aiInsight.explanation}</p>
              )}
            </Card>
          )}

          <Card className="space-y-4">
            <h2 className="font-[Manrope] text-base font-bold text-[#0F172A] flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-[#4F46E5]" aria-hidden="true" />
              Official Updates ({officialComments.length})
            </h2>
            {officialComments.length === 0 ? (
              <p className="text-xs text-[#64748B]">
                No officer notes posted yet. Use the dispatch panel on the right to send an update.
              </p>
            ) : (
              <div className="space-y-3">
                {officialComments.map((c, idx) => (
                  <div
                    key={c._id || idx}
                    className="rounded-xl bg-[#F8FAFC] border border-[#E5E9F2] p-3.5"
                  >
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-bold text-[#0F172A]">
                        {c.authorName || 'Authority Officer'}
                      </span>
                      <span className="text-[#64748B] flex items-center gap-1">
                        <Calendar className="w-3 h-3" aria-hidden="true" />
                        {c.createdAt ? new Date(c.createdAt).toLocaleString() : 'Just now'}
                      </span>
                    </div>
                    <p className="text-xs text-[#334155] mt-1.5 leading-relaxed">{c.text}</p>
                  </div>
                ))}
              </div>
            )}
          </Card>

          <Card className="space-y-4">
            <h2 className="font-[Manrope] text-base font-bold text-[#0F172A] flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#4F46E5]" aria-hidden="true" />
              Activity History
            </h2>
            <ol className="space-y-3.5">
              {auditEntries.map((item, idx) => (
                <li key={item._id || idx} className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-[#D1FAE5] text-[#059669] flex items-center justify-center shrink-0 mt-0.5">
                    <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-[#0F172A]">
                      {item.action?.replace(/_/g, ' ') || 'Update'}
                    </p>
                    <p className="text-xs text-[#64748B] mt-0.5">{item.details}</p>
                    <p className="text-[11px] text-[#94A3B8] mt-0.5">
                      {item.createdAt ? new Date(item.createdAt).toLocaleString() : ''}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </Card>
        </div>

        {/* Sticky Right Column: Easy 1-Tap Dispatch Actions */}
        <Card className="lg:col-span-5 lg:sticky lg:top-20 space-y-5">
          <div>
            <h2 className="font-[Manrope] text-base font-bold text-[#0F172A]">
              Officer Dispatch Actions
            </h2>
            <p className="text-xs text-[#64748B] mt-0.5">
              Update status, assign a team, or notify the citizen below.
            </p>
          </div>

          <form onSubmit={handleSave} className="space-y-5">
            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-2">
                Incident Status (1-Tap)
              </label>
              <div className="flex flex-wrap gap-2">
                {STATUS_OPTIONS.map((s) => {
                  const chosen = status === s.id;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setStatus(s.id)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                        chosen
                          ? 'bg-[#4F46E5] text-white border-[#4F46E5] shadow-xs'
                          : 'bg-[#F8FAFC] text-[#334155] border-[#E5E9F2] hover:border-[#C7D2FE]'
                      }`}
                    >
                      {s.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <Select
              label="Assigned Department"
              value={departmentId}
              onChange={(e) => setDepartmentId(e.target.value)}
              placeholder="-- Select Department --"
              options={departments.map((d) => ({
                value: d._id,
                label: d.departmentName,
              }))}
            />

            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                Official Note (Sent to Citizen)
              </label>
              <div className="flex flex-wrap gap-1.5 mb-2">
                {QUICK_NOTES.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setComment(preset)}
                    className="px-2.5 py-1 rounded-full bg-[#EEF2FF] text-[#4F46E5] text-[11px] font-medium hover:bg-[#E0E7FF] transition-colors cursor-pointer"
                  >
                    + {preset}
                  </button>
                ))}
              </div>
              <textarea
                rows={3}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Click a quick note above or write your own update..."
                className="w-full p-3 rounded-xl border border-[#E5E9F2] text-sm text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/25 focus:border-[#4F46E5] resize-none"
              />
            </div>

            <div className="space-y-2.5">
              <Button type="submit" variant="primary" fullWidth leftIcon={Save} isLoading={saving}>
                Save Incident Update
              </Button>
              {nextIncident && (
                <Button
                  type="button"
                  variant="outline"
                  fullWidth
                  rightIcon={ArrowRight}
                  disabled={saving}
                  onClick={handleSaveAndNext}
                  className="border-[#C7D2FE] bg-[#EEF2FF]/70 text-[#4F46E5] hover:bg-[#E0E7FF] font-semibold"
                >
                  Save &amp; Next Incident
                </Button>
              )}
            </div>
          </form>
        </Card>
      </div>

      {/* Fullscreen Photo Lightbox */}
      <Modal
        isOpen={zoomOpen}
        onClose={() => setZoomOpen(false)}
        title={`${incident.incidentId} · Evidence Photo`}
        description={incident.location}
        size="xl"
      >
        {activeMedia && activeMedia.type !== 'video' && (
          <img
            src={activeMedia.url}
            alt="Full size incident evidence"
            className="w-full max-h-[75vh] object-contain rounded-xl bg-[#F8FAFC]"
          />
        )}
      </Modal>
    </div>
  );
}

export default IncidentDetailPage;