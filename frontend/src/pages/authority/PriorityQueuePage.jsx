import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Users, FileText, MapPin, Info, ChevronRight } from 'lucide-react';
import { PageHeader } from '../../components/common/PageHeader.jsx';
import { Card } from '../../components/common/Card.jsx';
import { PriorityBadge } from '../../components/common/PriorityBadge.jsx';
import { StatusBadge } from '../../components/common/StatusBadge.jsx';
import { getCategoryById } from '../../constants/categories.js';
import { incidentService } from '../../services/incidentService.js';

export function PriorityQueuePage() {
  const [incidents, setIncidents] = useState([]);
  const [filterMode, setFilterMode] = useState('active');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    incidentService
      .list({ limit: 50 })
      .then((rows) => {
        if (active && Array.isArray(rows)) setIncidents(rows);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const ranked = useMemo(() => {
    return incidents.filter((item) => {
      if (filterMode === 'active') return !['resolved', 'rejected'].includes(item.status);
      if (filterMode === 'critical') {
        return !['resolved', 'rejected'].includes(item.status) && (item.priorityScore ?? 0) >= 75;
      }
      if (filterMode === 'unassigned') {
        return !['resolved', 'rejected'].includes(item.status) && !item.assignedDepartment;
      }
      return true;
    });
  }, [incidents, filterMode]);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Triage & Ranking"
        title="Priority Queue"
        description="Live civic incidents ranked automatically by severity, confirmations, and urgency."
      />

      {/* Responsible AI Note + Filter Tabs */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-start gap-2.5 rounded-2xl border border-[#DBEAFE] bg-[#EFF6FF] p-3.5 text-xs text-[#1E40AF] flex-1">
          <Info className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
          <p className="leading-relaxed">
            Scores combine visual severity, location importance, and citizen votes to assist triage.
            Click any card below to inspect evidence and assign a team.
          </p>
        </div>

        <div className="inline-flex rounded-xl bg-white border border-[#E5E9F2] p-1 shrink-0">
          {[
            { id: 'active', label: 'Active Queue' },
            { id: 'critical', label: 'High / Critical' },
            { id: 'unassigned', label: 'Unassigned' },
            { id: 'all', label: 'All' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilterMode(tab.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                filterMode === tab.id
                  ? 'bg-[#0F172A] text-white'
                  : 'text-[#64748B] hover:text-[#0F172A]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Ranked List */}
      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-24 rounded-2xl bg-[#F1F5F9] animate-pulse" />
          ))}
        </div>
      ) : ranked.length === 0 ? (
        <Card className="p-10 text-center">
          <p className="text-sm font-bold text-[#0F172A]">No incidents in this queue</p>
          <p className="text-xs text-[#64748B] mt-1">
            Switch tabs above or wait for new citizen submissions.
          </p>
        </Card>
      ) : (
        <div className="space-y-3">
          {ranked.map((item, idx) => {
            const targetId = item._id || item.id;
            const cat = getCategoryById(item.category);
            const score = typeof item.priorityScore === 'number' ? item.priorityScore : 50;

            return (
              <Link key={targetId || item.incidentId} to={`/authority/incidents/${targetId}`} className="block group">
                <Card
                  interactive
                  className="flex flex-col lg:flex-row lg:items-center gap-5 p-5"
                >
                  {/* Rank & Score */}
                  <div className="flex items-center gap-4 shrink-0">
                    <div
                      className={`w-9 h-9 rounded-xl font-mono text-sm font-bold flex items-center justify-center ${
                        idx === 0 && score >= 75
                          ? 'bg-[#FEE2E2] text-[#DC2626]'
                          : 'bg-[#EEF2FF] text-[#4F46E5]'
                      }`}
                    >
                      #{idx + 1}
                    </div>
                    <div className="w-16 text-center">
                      <div className="font-[Manrope] text-2xl font-extrabold text-[#0F172A] tabular-nums leading-none">
                        {score}
                      </div>
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-[#94A3B8] mt-1">
                        Score
                      </p>
                    </div>
                  </div>

                  {/* Details */}
                  <div className="flex-1 min-w-0 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#64748B]">
                      <span className="font-mono font-semibold">{item.incidentId}</span>
                      <span>·</span>
                      <span>{cat.label}</span>
                      <PriorityBadge priority={item.severity} score={score} size="sm" />
                      <StatusBadge status={item.status} size="sm" />
                    </div>
                    <h3 className="font-[Manrope] text-base font-bold text-[#0F172A] group-hover:text-[#4F46E5] transition-colors truncate">
                      {item.description || cat.label}
                    </h3>
                    <div className="flex flex-wrap items-center gap-4 text-xs text-[#64748B]">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-[#4F46E5]" aria-hidden="true" />
                        {item.location}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <FileText className="w-3.5 h-3.5 text-[#D97706]" aria-hidden="true" />
                        {item.relatedReports?.length || 1} report(s)
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Users className="w-3.5 h-3.5 text-[#2563EB]" aria-hidden="true" />
                        {item.citizenConfirmationCount ?? 0} votes
                      </span>
                    </div>
                  </div>

                  {/* Score Bar & Arrow */}
                  <div className="lg:w-44 shrink-0 flex items-center gap-3">
                    <div className="flex-1 h-2 rounded-full bg-[#F1F5F9] overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{
                          width: `${score}%`,
                          backgroundColor:
                            score >= 80 ? '#DC2626' : score >= 60 ? '#D97706' : '#4F46E5',
                        }}
                      />
                    </div>
                    <ChevronRight className="w-4 h-4 text-[#94A3B8] group-hover:text-[#4F46E5] shrink-0" />
                  </div>
                </Card>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default PriorityQueuePage;