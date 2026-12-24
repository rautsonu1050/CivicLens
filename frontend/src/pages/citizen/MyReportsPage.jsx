import React, { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import {
  Camera,
  LayoutGrid,
  List,
  MapPin,
  Calendar,
  Trash2,
  ArrowRight,
} from 'lucide-react';
import { PageHeader } from '../../components/common/PageHeader.jsx';
import { Button } from '../../components/common/Button.jsx';
import { Card } from '../../components/common/Card.jsx';
import { SearchBar } from '../../components/common/SearchBar.jsx';
import { FilterDropdown } from '../../components/common/FilterDropdown.jsx';
import { StatusBadge } from '../../components/common/StatusBadge.jsx';
import { PriorityBadge } from '../../components/common/PriorityBadge.jsx';
import { EmptyState } from '../../components/common/EmptyState.jsx';
import { LoadingSpinner } from '../../components/common/LoadingSpinner.jsx';
import { ISSUE_CATEGORIES, getCategoryById } from '../../constants/categories.js';
import { STATUS_OPTIONS } from '../../constants/statuses.js';
import { reportService } from '../../services/reportService.js';
import { cn } from '../../utils/cn.js';

export function MyReportsPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState('');
  const [search, setSearch] = useState(() => searchParams.get('search') || '');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [viewMode, setViewMode] = useState('list');

  useEffect(() => {
    const q = searchParams.get('search');
    if (q !== null) setSearch(q);
  }, [searchParams]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    reportService
      .getMyReports({ limit: 50 })
      .then((rows) => {
        if (active) setReports(Array.isArray(rows) ? rows : []);
      })
      .catch((err) => {
        if (active) toast.error(err.message || 'Could not load your reports.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleDelete = async (id, code) => {
    setDeletingId(id);
    try {
      await reportService.deleteReport(id);
      setReports((prev) => prev.filter((r) => (r._id || r.id) !== id));
      toast.success(`Report ${code} deleted.`);
    } catch (err) {
      toast.error(err.message || 'Only submitted reports can be deleted.');
    } finally {
      setDeletingId('');
    }
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return reports.filter((r) => {
      const code = (r.reportId || r.id || '').toLowerCase();
      const text = (r.title || r.description || '').toLowerCase();
      const loc = (r.location || '').toLowerCase();
      const matchesSearch = !q || code.includes(q) || text.includes(q) || loc.includes(q);
      const matchesCat = categoryFilter === 'all' || r.category === categoryFilter;
      const matchesStatus = statusFilter === 'all' || r.status === statusFilter;
      return matchesSearch && matchesCat && matchesStatus;
    });
  }, [reports, search, categoryFilter, statusFilter]);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Citizen Reports"
        title="My Reports"
        description="Track every civic issue you have submitted and review status updates."
        actions={
          <Link to="/citizen/report">
            <Button variant="primary" size="sm" leftIcon={Camera}>
              Report an Issue
            </Button>
          </Link>
        }
      />

      <Card padding="sm">
        <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center">
          <SearchBar
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onClear={() => setSearch('')}
            placeholder="Search report ID, description, or location..."
            className="md:flex-1"
          />
          <FilterDropdown
            label="Category"
            value={categoryFilter}
            onChange={setCategoryFilter}
            placeholder="All Categories"
            options={ISSUE_CATEGORIES.map((c) => ({ value: c.id, label: c.shortLabel }))}
          />
          <FilterDropdown
            label="Status"
            value={statusFilter}
            onChange={setStatusFilter}
            placeholder="All Statuses"
            options={STATUS_OPTIONS.map((s) => ({ value: s.id, label: s.label }))}
          />
          <div className="inline-flex rounded-xl bg-[#F4F6FB] p-1 border border-[#E5E9F2] self-start">
            <button
              type="button"
              onClick={() => setViewMode('list')}
              aria-label="List view"
              className={cn(
                'p-2 rounded-lg transition-colors cursor-pointer',
                viewMode === 'list' ? 'bg-white text-[#4F46E5] shadow-xs' : 'text-[#64748B]'
              )}
            >
              <List className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              aria-label="Grid view"
              className={cn(
                'p-2 rounded-lg transition-colors cursor-pointer',
                viewMode === 'grid' ? 'bg-white text-[#4F46E5] shadow-xs' : 'text-[#64748B]'
              )}
            >
              <LayoutGrid className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </Card>

      {loading ? (
        <div className="py-16 flex justify-center">
          <LoadingSpinner size="lg" showLabel label="Loading your submitted reports..." />
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          title={reports.length === 0 ? 'No reports submitted yet' : 'No reports match your filters'}
          description={
            reports.length === 0
              ? 'Submit your first street photo report and track progress here.'
              : 'Try clearing your search or resetting the status and category filters.'
          }
          actionLabel={reports.length === 0 ? 'Report an Issue' : 'Reset Filters'}
          onAction={() => {
            if (reports.length === 0) {
              navigate('/citizen/report');
              return;
            }
            setSearch('');
            setCategoryFilter('all');
            setStatusFilter('all');
          }}
          actionVariant={reports.length === 0 ? 'primary' : 'outline'}
        />
      ) : (
        <div
          className={cn(
            viewMode === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 gap-4' : 'space-y-3'
          )}
        >
          {filtered.map((report, idx) => {
            const cat = getCategoryById(report.category);
            const recordId = report._id || report.id;
            const code = report.reportId || report.id;
            const title = report.title || report.description || cat.label;
            const dateStr =
              report.date ||
              (report.submittedAt
                ? new Date(report.submittedAt).toLocaleDateString()
                : 'Recent');
            const score = report.incidentId?.priorityScore ?? report.score;

            return (
              <motion.div
                key={recordId}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25, delay: Math.min(idx * 0.04, 0.24) }}
              >
                <Card padding="sm" className="p-5 space-y-3.5 hover:border-[#C7D2FE] transition-colors">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex items-start gap-3.5 min-w-0 flex-1">
                      {report.imageUrl ? (
                        <img
                          src={report.imageUrl}
                          alt={cat.shortLabel}
                          className="w-16 h-14 rounded-xl object-cover border border-[#E5E9F2] shrink-0"
                        />
                      ) : (
                        <div
                          className="w-16 h-14 rounded-xl flex items-center justify-center text-[11px] font-bold border border-[#E5E9F2] shrink-0"
                          style={{ backgroundColor: cat.bgColor, color: cat.color }}
                        >
                          {cat.shortLabel}
                        </div>
                      )}

                      <div className="min-w-0">
                        <div className="flex items-center gap-2 text-xs text-[#64748B] mb-1">
                          <span className="font-mono font-semibold text-[#0F172A]">{code}</span>
                          <span>·</span>
                          <span>{cat.shortLabel}</span>
                        </div>
                        <Link
                          to={`/citizen/reports/${recordId}`}
                          className="font-[Manrope] text-base font-bold text-[#0F172A] hover:text-[#4F46E5] transition-colors line-clamp-1"
                        >
                          {title}
                        </Link>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {typeof score === 'number' && <PriorityBadge score={Math.round(score)} size="sm" />}
                      <StatusBadge status={report.status} size="sm" />
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#E5E9F2] text-xs text-[#64748B]">
                    <div className="flex flex-wrap items-center gap-4">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-[#4F46E5]" aria-hidden="true" />
                        {report.location}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-[#4F46E5]" aria-hidden="true" />
                        {dateStr}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      {report.status === 'submitted' && (
                        <button
                          type="button"
                          disabled={deletingId === recordId}
                          onClick={() => handleDelete(recordId, code)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold text-[#DC2626] hover:bg-[#FEF2F2] transition-colors cursor-pointer disabled:opacity-50"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{deletingId === recordId ? 'Deleting...' : 'Delete'}</span>
                        </button>
                      )}
                      <Link
                        to={`/citizen/reports/${recordId}`}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold text-[#4F46E5] hover:bg-[#EEF2FF] transition-colors"
                      >
                        <span>Details</span>
                        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </Link>
                    </div>
                  </div>
                </Card>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default MyReportsPage;