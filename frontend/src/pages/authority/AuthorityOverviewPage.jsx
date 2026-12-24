import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  FileText,
  AlertTriangle,
  CheckCircle2,
  FolderOpen,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
} from 'recharts';
import { Button } from '../../components/common/Button.jsx';
import { StatCard } from '../../components/dashboard/StatCard.jsx';
import { ChartCard } from '../../components/dashboard/ChartCard.jsx';
import { DataTable } from '../../components/common/DataTable.jsx';
import { StatusBadge } from '../../components/common/StatusBadge.jsx';
import { PriorityBadge } from '../../components/common/PriorityBadge.jsx';
import { getCategoryById } from '../../constants/categories.js';
import { analyticsService } from '../../services/analyticsService.js';
import { incidentService } from '../../services/incidentService.js';

const CHART_COLORS = ['#4F46E5', '#2563EB', '#059669', '#D97706', '#DC2626', '#7C3AED', '#64748B'];

const SEVERITY_META = [
  { key: 'critical', label: 'Critical', color: '#DC2626' },
  { key: 'high', label: 'High', color: '#D97706' },
  { key: 'medium', label: 'Medium', color: '#2563EB' },
  { key: 'low', label: 'Low', color: '#64748B' },
];

export function AuthorityOverviewPage() {
  const navigate = useNavigate();

  const [overview, setOverview] = useState({
    totalIncidents: 0,
    openIncidents: 0,
    criticalIncidents: 0,
    resolvedIncidents: 0,
    resolutionRate: 0,
  });
  const [categoryData, setCategoryData] = useState([]);
  const [severityMap, setSeverityMap] = useState({});
  const [incidents, setIncidents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function loadDashboard() {
      setLoading(true);
      const [ovRes, catRes, sevRes, incRes] = await Promise.allSettled([
        analyticsService.getOverview(),
        analyticsService.getCategoryBreakdown(),
        analyticsService.getSeverityBreakdown(),
        incidentService.list({ limit: 6 }),
      ]);

      if (!active) return;

      if (ovRes.status === 'fulfilled' && ovRes.value) {
        setOverview((prev) => ({ ...prev, ...ovRes.value }));
      }

      if (catRes.status === 'fulfilled' && Array.isArray(catRes.value)) {
        setCategoryData(
          catRes.value.map((item, idx) => ({
            name: getCategoryById(item.category || item.name).shortLabel,
            count: item.count || 0,
            color: CHART_COLORS[idx % CHART_COLORS.length],
          }))
        );
      }

      if (sevRes.status === 'fulfilled' && Array.isArray(sevRes.value)) {
        const counts = {};
        sevRes.value.forEach((item) => {
          if (item.severity) counts[item.severity] = item.count || 0;
        });
        setSeverityMap(counts);
      }

      if (incRes.status === 'fulfilled' && Array.isArray(incRes.value)) {
        setIncidents(
          incRes.value.map((item) => ({
            ...item,
            id: item._id || item.id,
          }))
        );
      }

      setLoading(false);
    }

    loadDashboard();
    return () => {
      active = false;
    };
  }, []);

  const severityChartData = useMemo(
    () =>
      SEVERITY_META.map((sev) => ({
        name: sev.label,
        value: severityMap[sev.key] || 0,
        color: sev.color,
      })).filter((d) => d.value > 0),
    [severityMap]
  );

  const ringRadius = 34;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const rate = Number(overview.resolutionRate) || 0;
  const ringOffset = ringCircumference - (rate / 100) * ringCircumference;

  const columns = [
    {
      key: 'incidentId',
      label: 'Incident',
      render: (row) => (
        <span className="font-mono text-xs font-semibold text-[#64748B]">
          {row.incidentId || row.id}
        </span>
      ),
    },
    {
      key: 'description',
      label: 'Issue & Location',
      render: (row) => {
        const cat = getCategoryById(row.category);
        return (
          <div className="min-w-0 max-w-xs">
            <p className="font-semibold text-[#0F172A] truncate">
              {row.title || row.description || cat.label}
            </p>
            <p className="text-xs text-[#64748B] truncate">{row.location}</p>
          </div>
        );
      },
    },
    {
      key: 'category',
      label: 'Category',
      render: (row) => (
        <span className="text-xs font-semibold text-[#334155]">
          {getCategoryById(row.category).shortLabel}
        </span>
      ),
    },
    {
      key: 'priorityScore',
      label: 'Priority',
      render: (row) => (
        <PriorityBadge
          priority={row.severity || row.priority}
          score={typeof row.priorityScore === 'number' ? row.priorityScore : row.score}
          showScore
          size="sm"
        />
      ),
    },
    {
      key: 'status',
      label: 'Status',
      render: (row) => <StatusBadge status={row.status} size="sm" />,
    },
    {
      key: 'confirmations',
      label: 'Votes',
      align: 'right',
      render: (row) => (
        <span className="tabular-nums font-semibold text-[#0F172A]">
          {row.priorityFactors?.citizenConfirmations ?? row.confirmations ?? 0}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Executive Command Hero (Single Primary CTA) */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0F172A] via-[#1E293B] to-[#1E1B4B] p-6 sm:p-8 text-white shadow-[0_14px_36px_rgba(15,23,42,0.18)]"
      >
        <div
          className="pointer-events-none absolute -top-24 -right-20 w-80 h-80 rounded-full bg-[#4F46E5]/25 blur-3xl"
          aria-hidden="true"
        />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2.5 max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/15 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#A5B4FC]">
              <span className="w-2 h-2 rounded-full bg-[#34D399] animate-pulse" />
              Authority Command Console
            </div>
            <h1 className="font-[Manrope] text-2xl sm:text-[32px] font-extrabold tracking-tight">
              Operations Overview
            </h1>
            <p className="text-sm text-slate-300 leading-relaxed">
              {loading
                ? 'Syncing live city incident feed...'
                : `${overview.openIncidents} open incident${overview.openIncidents === 1 ? '' : 's'} in queue with ${overview.criticalIncidents} critical alert${overview.criticalIncidents === 1 ? '' : 's'} requiring priority dispatch.`}
            </p>
          </div>

          <div className="flex items-center gap-5 shrink-0">
            <div className="hidden sm:flex items-center gap-3.5 rounded-2xl bg-white/10 border border-white/15 px-4 py-3 backdrop-blur-sm">
              <div className="relative w-20 h-20 flex items-center justify-center">
                <svg className="w-20 h-20 -rotate-90" viewBox="0 0 84 84" aria-hidden="true">
                  <circle
                    cx="42"
                    cy="42"
                    r={ringRadius}
                    fill="none"
                    stroke="rgba(255,255,255,0.16)"
                    strokeWidth="7"
                  />
                  <motion.circle
                    cx="42"
                    cy="42"
                    r={ringRadius}
                    fill="none"
                    stroke="#34D399"
                    strokeWidth="7"
                    strokeLinecap="round"
                    strokeDasharray={ringCircumference}
                    initial={{ strokeDashoffset: ringCircumference }}
                    animate={{ strokeDashoffset: ringOffset }}
                    transition={{ duration: 0.8, ease: 'easeOut' }}
                  />
                </svg>
                <span className="absolute font-[Manrope] text-sm font-extrabold tabular-nums">
                  {loading ? '--' : `${rate}%`}
                </span>
              </div>
              <div>
                <p className="text-xs font-bold text-white flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#34D399]" aria-hidden="true" />
                  SLA Progress
                </p>
                <p className="text-[11px] text-slate-300 mt-0.5">
                  {overview.resolvedIncidents} resolved
                </p>
              </div>
            </div>

            <Link to="/authority/incidents">
              <Button
                variant="primary"
                size="lg"
                rightIcon={ArrowRight}
                className="rounded-xl bg-white text-[#0F172A] hover:bg-slate-100 shadow-lg border-0 font-bold"
              >
                Open Incident Queue
              </Button>
            </Link>
          </div>
        </div>
      </motion.div>

      {/* 4 Animated KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {[
          { title: 'Total Incidents', value: loading ? '--' : overview.totalIncidents, icon: FileText, tone: 'indigo' },
          { title: 'Open Queue', value: loading ? '--' : overview.openIncidents, icon: FolderOpen, tone: 'high', subtitle: 'awaiting action' },
          { title: 'Critical Alerts', value: loading ? '--' : overview.criticalIncidents, icon: AlertTriangle, tone: 'critical', subtitle: 'immediate attention' },
          { title: 'Resolved', value: loading ? '--' : overview.resolvedIncidents, icon: CheckCircle2, tone: 'resolved', trend: `${rate}%`, trendDirection: 'up' },
        ].map((kpi, idx) => (
          <motion.div
            key={kpi.title}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: idx * 0.05 }}
          >
            <StatCard
              title={kpi.title}
              value={kpi.value}
              icon={kpi.icon}
              tone={kpi.tone}
              subtitle={kpi.subtitle}
              trend={kpi.trend}
              trendDirection={kpi.trendDirection}
              tinted
            />
          </motion.div>
        ))}
      </div>

      {/* Dual Visual Analytics Charts (Zero Button Clutter) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <ChartCard
          className="lg:col-span-7"
          title="Workload by Category"
          description="Live distribution of reported civic problems across departments."
          height={240}
        >
          {categoryData.length === 0 ? (
            <div className="h-[240px] flex items-center justify-center text-sm text-[#64748B]">
              {loading ? 'Loading category chart...' : 'No incidents recorded yet.'}
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={categoryData} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E9F2" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    borderColor: '#E5E9F2',
                    borderRadius: '12px',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="count" name="Incidents" radius={[8, 8, 0, 0]}>
                  {categoryData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </ChartCard>

        <ChartCard
          className="lg:col-span-5"
          title="Urgency Mix"
          description="Share of incidents grouped by severity level."
          height={240}
        >
          {severityChartData.length === 0 ? (
            <div className="h-[240px] flex items-center justify-center text-sm text-[#64748B]">
              {loading ? 'Loading severity split...' : 'No severity data yet.'}
            </div>
          ) : (
            <div className="h-[240px] grid grid-cols-1 sm:grid-cols-2 items-center gap-3">
              <div className="h-[210px] relative">
                <ResponsiveContainer width="100%" height={210}>
                  <PieChart>
                    <Pie
                      data={severityChartData}
                      innerRadius={54}
                      outerRadius={80}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {severityChartData.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} strokeWidth={0} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#FFFFFF',
                        borderColor: '#E5E9F2',
                        borderRadius: '12px',
                        fontSize: '12px',
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="font-[Manrope] text-lg font-extrabold text-[#0F172A] tabular-nums">
                    {overview.totalIncidents}
                  </span>
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-[#64748B]">
                    Total
                  </span>
                </div>
              </div>

              <div className="space-y-2.5 pr-2">
                {SEVERITY_META.map((sev) => (
                  <div key={sev.key} className="flex items-center justify-between text-xs">
                    <span className="flex items-center gap-2 font-semibold text-[#334155]">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: sev.color }}
                      />
                      {sev.label}
                    </span>
                    <span className="font-bold text-[#0F172A] tabular-nums">
                      {severityMap[sev.key] || 0}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </ChartCard>
      </div>

      {/* Live Priority Queue Table */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-[Manrope] text-base font-bold text-[#0F172A]">
              Urgent Incidents Feed
            </h2>
            <p className="text-xs text-[#64748B]">
              Click any incident row to inspect evidence, assign a crew, or update status.
            </p>
          </div>
          <Link
            to="/authority/priority-queue"
            className="text-xs font-semibold text-[#4F46E5] hover:underline"
          >
            Priority queue →
          </Link>
        </div>

        <DataTable
          columns={columns}
          data={incidents}
          keyField="id"
          isLoading={loading}
          onRowClick={(row) => navigate(`/authority/incidents/${row._id || row.id}`)}
          emptyTitle="No incidents yet"
          emptyDescription="Citizen reports will appear here automatically once submitted."
        />
      </div>
    </div>
  );
}

export default AuthorityOverviewPage;