import React, { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { toast } from 'sonner';
import {
  Download,
  MapPin,
  Users,
  FileText,
  ArrowRight,
  CheckCircle2,
  Play,
  Eye,
  Film,
} from 'lucide-react';
import { PageHeader } from '../../components/common/PageHeader.jsx';
import { Button } from '../../components/common/Button.jsx';
import { Card } from '../../components/common/Card.jsx';
import { SearchBar } from '../../components/common/SearchBar.jsx';
import { FilterDropdown } from '../../components/common/FilterDropdown.jsx';
import { DataTable } from '../../components/common/DataTable.jsx';
import { Pagination } from '../../components/common/Pagination.jsx';
import { StatusBadge } from '../../components/common/StatusBadge.jsx';
import { PriorityBadge } from '../../components/common/PriorityBadge.jsx';
import { Modal } from '../../components/common/Modal.jsx';
import { ISSUE_CATEGORIES, getCategoryById } from '../../constants/categories.js';
import { STATUS_OPTIONS } from '../../constants/statuses.js';
import { PRIORITY_OPTIONS } from '../../constants/priorities.js';
import { incidentService } from '../../services/incidentService.js';
import { departmentService } from '../../services/departmentService.js';
import { exportToCSV } from '../../utils/exportData.js';

const PAGE_SIZE = 8;

const STATUS_TABS = [
  { id: 'all', label: 'All' },
  { id: 'submitted', label: 'New' },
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

function isVideoUrl(url = '') {
  return /\.(mp4|webm|mov)(\?|$)/i.test(url);
}

export function IncidentManagementPage() {
  const [searchParams] = useSearchParams();
  const [incidents, setIncidents] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [busyRowId, setBusyRowId] = useState('');

  const [search, setSearch] = useState(() => searchParams.get('search') || '');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [statusTab, setStatusTab] = useState('all');
  const [page, setPage] = useState(1);

  const [selected, setSelected] = useState(null);
  const [editStatus, setEditStatus] = useState('submitted');
  const [editDeptId, setEditDeptId] = useState('');
  const [comment, setComment] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const q = searchParams.get('search');
    if (q !== null) {
      setSearch(q);
      setPage(1);
    }
  }, [searchParams]);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [incRes, deptRes] = await Promise.all([
        incidentService.listWithPagination({
          page,
          limit: PAGE_SIZE,
          search: search.trim() || undefined,
          category: categoryFilter !== 'all' ? categoryFilter : undefined,
          severity: priorityFilter !== 'all' ? priorityFilter : undefined,
          status: statusTab !== 'all' ? statusTab : undefined,
          sortBy: 'priorityScore',
        }),
        departmentService.list(),
      ]);

      const rows = (incRes.incidents || []).map((item) => ({
        ...item,
        id: item._id || item.id,
      }));
      setIncidents(rows);
      setPagination(incRes.pagination || { page: 1, total: rows.length, totalPages: 1 });
      if (Array.isArray(deptRes)) setDepartments(deptRes);
    } catch (err) {
      toast.error(err.message || 'Failed to load incidents.');
    } finally {
      setLoading(false);
    }
  }, [page, search, categoryFilter, priorityFilter, statusTab]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleQuickAssign = async (row, departmentId) => {
    if (!departmentId) return;
    const targetId = row._id || row.id;
    setBusyRowId(targetId);
    try {
      await incidentService.assignDepartment(targetId, { departmentId });
      toast.success(`Assigned ${row.incidentId || targetId}.`);
      await loadData();
    } catch (err) {
      toast.error(err.message || 'Could not assign department.');
    } finally {
      setBusyRowId('');
    }
  };

  const handleQuickStatus = async (row, nextStatus, successMsg) => {
    const targetId = row._id || row.id;
    setBusyRowId(targetId);
    try {
      await incidentService.updateStatus(targetId, { status: nextStatus });
      toast.success(successMsg);
      await loadData();
    } catch (err) {
      toast.error(err.message || 'Could not update status.');
    } finally {
      setBusyRowId('');
    }
  };

  const openIncidentModal = (row) => {
    setSelected(row);
    setEditStatus(row.status);
    setEditDeptId(row.assignedDepartment?._id || '');
    setComment('');
  };

  const handleSave = async () => {
    if (!selected) return;
    const targetId = selected._id || selected.id;
    const currentDeptId = selected.assignedDepartment?._id || '';
    const trimmedComment = comment.trim();

    if (
      editStatus === selected.status &&
      editDeptId === currentDeptId &&
      trimmedComment.length < 2
    ) {
      toast.info('No changes to save.');
      return;
    }

    setSaving(true);
    try {
      if (editDeptId && editDeptId !== currentDeptId) {
        await incidentService.assignDepartment(targetId, {
          departmentId: editDeptId,
          note: trimmedComment || undefined,
        });
      }

      if (editStatus !== selected.status) {
        await incidentService.updateStatus(targetId, {
          status: editStatus,
          note: trimmedComment || undefined,
        });
      }

      if (trimmedComment.length >= 2) {
        await incidentService.addComment(targetId, { text: trimmedComment });
      }

      toast.success(`Updated ${selected.incidentId || targetId}.`);
      setSelected(null);
      await loadData();
    } catch (err) {
      toast.error(err.message || 'Failed to save incident update.');
    } finally {
      setSaving(false);
    }
  };

  const handleExport = () => {
    if (!incidents.length) {
      toast.info('No incidents to export.');
      return;
    }
    exportToCSV(
      incidents.map((item) => ({
        IncidentID: item.incidentId || item.id,
        Category: getCategoryById(item.category).shortLabel,
        Description: item.description || '',
        Location: item.location || '',
        Department: item.assignedDepartment?.departmentName || 'Unassigned',
        PriorityScore: item.priorityScore ?? 0,
        Severity: item.severity || 'medium',
        Status: item.status || 'submitted',
        Confirmations: item.citizenConfirmationCount ?? 0,
      })),
      `civiclens-incidents-page-${page}.csv`
    );
    toast.success('CSV exported.');
  };

  const columns = [
    {
      key: 'description',
      label: 'Incident',
      render: (row) => {
        const cat = getCategoryById(row.category);
        const mediaUrl = row.evidenceImages?.[0]?.url;
        const isVideo = isVideoUrl(mediaUrl);

        return (
          <div className="flex items-center gap-3 min-w-[230px] max-w-xs">
            {mediaUrl && !isVideo ? (
              <img
                src={mediaUrl}
                alt={cat.shortLabel}
                className="w-11 h-11 rounded-xl object-cover border border-[#E5E9F2] shrink-0"
              />
            ) : mediaUrl && isVideo ? (
              <div className="w-11 h-11 rounded-xl bg-[#0F172A] text-white flex items-center justify-center shrink-0">
                <Film className="w-4 h-4" aria-hidden="true" />
              </div>
            ) : (
              <div
                className="w-11 h-11 rounded-xl flex items-center justify-center font-bold text-[11px] shrink-0 border border-[#E5E9F2]"
                style={{ backgroundColor: cat.bgColor, color: cat.color }}
              >
                {cat.shortLabel.slice(0, 4)}
              </div>
            )}

            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-[11px] text-[#64748B]">
                <span className="font-mono font-semibold">{row.incidentId || row.id}</span>
                <span>·</span>
                <span className="font-semibold text-[#4F46E5]">{cat.shortLabel}</span>
              </div>
              <p className="font-bold text-[#0F172A] truncate">
                {row.title || row.description || cat.label}
              </p>
              <p className="text-xs text-[#64748B] truncate flex items-center gap-1">
                <MapPin className="w-3 h-3 text-[#4F46E5] shrink-0" aria-hidden="true" />
                <span className="truncate">{row.location}</span>
              </p>
            </div>
          </div>
        );
      },
    },
    {
      key: 'priorityScore',
      label: 'Priority',
      render: (row) => (
        <PriorityBadge
          priority={row.severity}
          score={typeof row.priorityScore === 'number' ? Math.round(row.priorityScore) : row.score}
          showScore
          size="sm"
        />
      ),
    },
    {
      key: 'department',
      label: 'Assign Team',
      render: (row) => {
        const targetId = row._id || row.id;
        return (
          <div onClick={(e) => e.stopPropagation()}>
            <select
              aria-label={`Assign department for ${row.incidentId || targetId}`}
              value={row.assignedDepartment?._id || ''}
              disabled={busyRowId === targetId}
              onChange={(e) => handleQuickAssign(row, e.target.value)}
              className="h-8 px-2.5 rounded-lg border border-[#E5E9F2] bg-white text-xs font-medium text-[#0F172A] cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/25 focus:border-[#4F46E5] max-w-[165px]"
            >
              <option value="">Unassigned</option>
              {departments.map((d) => (
                <option key={d._id} value={d._id}>
                  {d.departmentName}
                </option>
              ))}
            </select>
          </div>
        );
      },
    },
    {
      key: 'status',
      label: 'Status',
      render: (row) => <StatusBadge status={row.status} size="sm" />,
    },
    {
      key: 'quickAction',
      label: 'Actions',
      align: 'right',
      render: (row) => {
        const targetId = row._id || row.id;
        const isBusy = busyRowId === targetId;

        return (
          <div
            className="inline-flex items-center justify-end gap-1.5"
            onClick={(e) => e.stopPropagation()}
          >
            {row.status === 'submitted' && (
              <Button
                variant="outline"
                size="sm"
                leftIcon={Eye}
                isLoading={isBusy}
                onClick={() =>
                  handleQuickStatus(row, 'under_review', `${row.incidentId} moved to review.`)
                }
              >
                Review
              </Button>
            )}

            {(row.status === 'under_review' || row.status === 'assigned') && (
              <Button
                variant="outline"
                size="sm"
                leftIcon={Play}
                isLoading={isBusy}
                onClick={() =>
                  handleQuickStatus(row, 'in_progress', `${row.incidentId} marked In Progress.`)
                }
              >
                Start Work
              </Button>
            )}

            {row.status === 'in_progress' && (
              <Button
                variant="primary"
                size="sm"
                leftIcon={CheckCircle2}
                isLoading={isBusy}
                onClick={() =>
                  handleQuickStatus(row, 'resolved', `${row.incidentId} marked Resolved!`)
                }
              >
                Resolve
              </Button>
            )}

            <Link to={`/authority/incidents/${targetId}`}>
              <Button
                variant="outline"
                size="sm"
                rightIcon={ArrowRight}
                className="border-[#C7D2FE] bg-[#EEF2FF] text-[#4F46E5] hover:bg-[#E0E7FF]"
              >
                Details
              </Button>
            </Link>
          </div>
        );
      },
    },
  ];

  const previewUrl = selected?.evidenceImages?.[0]?.url;

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Authority Dispatch"
        title="Incident Management"
        description="Assign teams inline, advance status in one click, or click any row to inspect & message the citizen."
        actions={
          <Button variant="outline" size="sm" leftIcon={Download} onClick={handleExport}>
            Export CSV
          </Button>
        }
      />

      <div className="flex flex-wrap items-center gap-2">
        {STATUS_TABS.map((tab) => {
          const active = statusTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setStatusTab(tab.id);
                setPage(1);
              }}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer border ${
                active
                  ? 'bg-[#0F172A] text-white border-[#0F172A] shadow-xs'
                  : 'bg-white text-[#475569] border-[#E5E9F2] hover:border-[#CBD5E1] hover:text-[#0F172A]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <Card padding="sm">
        <div className="flex flex-col md:flex-row gap-3">
          <SearchBar
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            onClear={() => {
              setSearch('');
              setPage(1);
            }}
            placeholder="Search incident ID, street, or issue description..."
            className="md:flex-1"
          />
          <FilterDropdown
            label="Category"
            value={categoryFilter}
            onChange={(val) => {
              setCategoryFilter(val);
              setPage(1);
            }}
            placeholder="All Categories"
            options={ISSUE_CATEGORIES.map((c) => ({ value: c.id, label: c.shortLabel }))}
          />
          <FilterDropdown
            label="Priority"
            value={priorityFilter}
            onChange={(val) => {
              setPriorityFilter(val);
              setPage(1);
            }}
            placeholder="All Severities"
            options={PRIORITY_OPTIONS.map((p) => ({ value: p.id, label: p.label }))}
          />
        </div>
      </Card>

      <DataTable
        columns={columns}
        data={incidents}
        keyField="id"
        isLoading={loading}
        onRowClick={openIncidentModal}
        emptyTitle="No incidents in this view"
        emptyDescription="Switch tabs above or wait for new citizen reports."
      />

      <Pagination
        currentPage={pagination.page || 1}
        totalPages={pagination.totalPages || 1}
        totalItems={pagination.total || 0}
        pageSize={PAGE_SIZE}
        onPageChange={setPage}
      />

      <Modal
        isOpen={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected ? `${selected.incidentId || selected.id}` : ''}
        description={selected?.location}
        size="lg"
        footer={
          <div className="flex w-full flex-wrap items-center justify-between gap-3">
            {selected && (
              <Link
                to={`/authority/incidents/${selected._id || selected.id}`}
                onClick={() => setSelected(null)}
              >
                <Button
                  variant="outline"
                  size="sm"
                  leftIcon={FileText}
                  rightIcon={ArrowRight}
                  className="border-[#C7D2FE] bg-[#EEF2FF] text-[#4F46E5] hover:bg-[#E0E7FF] font-semibold"
                >
                  View Full Details
                </Button>
              </Link>
            )}
            <div className="flex items-center gap-2 ml-auto">
              <Button variant="outline" size="sm" onClick={() => setSelected(null)}>
                Cancel
              </Button>
              <Button variant="primary" size="sm" onClick={handleSave} isLoading={saving}>
                Save Update
              </Button>
            </div>
          </div>
        }
      >
        {selected && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-start">
              {previewUrl && (
                <div className="sm:col-span-5 rounded-xl overflow-hidden bg-[#F8FAFC] border border-[#E5E9F2] aspect-[4/3] flex items-center justify-center">
                  {isVideoUrl(previewUrl) ? (
                    <video src={previewUrl} controls className="w-full h-full object-cover" />
                  ) : (
                    <img src={previewUrl} alt="Evidence" className="w-full h-full object-cover" />
                  )}
                </div>
              )}

              <div className={previewUrl ? 'sm:col-span-7 space-y-2.5' : 'sm:col-span-12 space-y-2.5'}>
                <div className="flex flex-wrap items-center gap-2">
                  <PriorityBadge
                    priority={selected.severity}
                    score={
                      typeof selected.priorityScore === 'number'
                        ? Math.round(selected.priorityScore)
                        : selected.score
                    }
                    showScore
                  />
                  <StatusBadge status={selected.status} />
                </div>
                <p className="text-sm text-[#0F172A] font-medium leading-relaxed">
                  {selected.description}
                </p>
                <div className="flex flex-wrap gap-3 text-xs text-[#64748B]">
                  <span className="inline-flex items-center gap-1">
                    <Users className="w-3.5 h-3.5 text-[#4F46E5]" />
                    {selected.citizenConfirmationCount ?? 0} citizen votes
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <FileText className="w-3.5 h-3.5 text-[#D97706]" />
                    {selected.relatedReports?.length || 1} report(s)
                  </span>
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-2">
                Set Status (1-Tap)
              </label>
              <div className="flex flex-wrap gap-2">
                {STATUS_OPTIONS.map((s) => {
                  const chosen = editStatus === s.id;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setEditStatus(s.id)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                        chosen
                          ? 'bg-[#4F46E5] text-white border-[#4F46E5]'
                          : 'bg-[#F8FAFC] text-[#334155] border-[#E5E9F2] hover:border-[#C7D2FE]'
                      }`}
                    >
                      {s.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                Assigned Department
              </label>
              <select
                value={editDeptId}
                onChange={(e) => setEditDeptId(e.target.value)}
                className="w-full h-10 px-3 rounded-xl border border-[#E5E9F2] bg-white text-sm text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/25 focus:border-[#4F46E5]"
              >
                <option value="">-- Unassigned --</option>
                {departments.map((dept) => (
                  <option key={dept._id} value={dept._id}>
                    {dept.departmentName}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                Official Note to Citizen (Optional)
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
                rows={2}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Click a quick note above or write your own update..."
                className="w-full p-3 rounded-xl border border-[#E5E9F2] text-sm text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/25 focus:border-[#4F46E5] resize-none"
              />
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

export default IncidentManagementPage;