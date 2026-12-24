import React, { useContext, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  FileText,
  Clock,
  CheckCircle2,
  Award,
  MapPin,
  ArrowRight,
  ThumbsUp,
  Sparkles,
} from 'lucide-react';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from 'recharts';
import { Button } from '../../components/common/Button.jsx';
import { Card, CardHeader, CardTitle, CardDescription } from '../../components/common/Card.jsx';
import { StatCard } from '../../components/dashboard/StatCard.jsx';
import { StatusBadge } from '../../components/common/StatusBadge.jsx';
import { getCategoryById } from '../../constants/categories.js';
import AuthContext from '../../context/AuthContext.jsx';
import { reportService } from '../../services/reportService.js';
import { incidentService } from '../../services/incidentService.js';
import { analyticsService } from '../../services/analyticsService.js';

const STEP_PROGRESS = {
  submitted: 25,
  under_review: 50,
  assigned: 75,
  in_progress: 85,
  resolved: 100,
  rejected: 100,
};

const PALETTE = ['#4F46E5', '#2563EB', '#059669', '#D97706', '#DC2626', '#7C3AED'];

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export function CitizenOverviewPage() {
  const auth = useContext(AuthContext);
  const displayName = auth?.user?.name || 'Citizen';

  const [reports, setReports] = useState([]);
  const [nearbyIssues, setNearbyIssues] = useState([]);
  const [cityStats, setCityStats] = useState({ totalReported: 0, totalSolved: 0, resolutionRate: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function loadOverview() {
      setLoading(true);
      const [reportsRes, nearbyRes, publicRes] = await Promise.allSettled([
        reportService.getMyReports({ limit: 50 }),
        incidentService.getPublicMap(),
        analyticsService.getPublicStats(),
      ]);

      if (!active) return;

      if (reportsRes.status === 'fulfilled' && Array.isArray(reportsRes.value)) {
        setReports(reportsRes.value);
      }
      if (nearbyRes.status === 'fulfilled' && Array.isArray(nearbyRes.value)) {
        setNearbyIssues(nearbyRes.value);
      }
      if (publicRes.status === 'fulfilled' && publicRes.value) {
        setCityStats((prev) => ({ ...prev, ...publicRes.value }));
      }
      setLoading(false);
    }

    loadOverview();
    return () => {
      active = false;
    };
  }, []);

  const totalCount = reports.length;
  const activeCount = reports.filter((r) =>
    ['submitted', 'under_review', 'assigned', 'in_progress'].includes(r.status)
  ).length;
  const resolvedCount = reports.filter((r) => r.status === 'resolved').length;
  const impactPoints = resolvedCount * 25 + activeCount * 10;
  const personalRate = totalCount > 0 ? Math.round((resolvedCount / totalCount) * 100) : 0;

  const recentList = reports.slice(0, 4);
  const nearbySpotlight = nearbyIssues.slice(0, 3);

  const cityCategoryData = useMemo(() => {
    const counts = {};
    nearbyIssues.forEach((item) => {
      const label = getCategoryById(item.category).shortLabel;
      counts[label] = (counts[label] || 0) + 1;
    });
    return Object.entries(counts)
      .map(([name, value], idx) => ({
        name,
        value,
        color: PALETTE[idx % PALETTE.length],
      }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 5);
  }, [nearbyIssues]);

  const ringRadius = 34;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference - (personalRate / 100) * ringCircumference;

  return (
    <div className="space-y-6">
      {/* Midnight Gradient Hero Banner (Single Primary CTA) */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0F172A] via-[#1E293B] to-[#312E81] p-6 sm:p-8 text-white shadow-[0_14px_36px_rgba(15,23,42,0.18)]"
      >
        {/* Decorative ambient glow */}
        <div
          className="pointer-events-none absolute -top-24 -right-16 w-72 h-72 rounded-full bg-[#4F46E5]/30 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-24 left-1/3 w-64 h-64 rounded-full bg-[#2563EB]/20 blur-3xl"
          aria-hidden="true"
        />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2.5 max-w-2xl">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-white/10 border border-white/15 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#C7D2FE]">
              <Sparkles className="w-3.5 h-3.5 text-[#818CF8]" aria-hidden="true" />
              CivicLens Citizen Hub
            </div>

            <h1 className="font-[Manrope] text-2xl sm:text-[32px] font-extrabold tracking-tight leading-tight">
              {getGreeting()}, {displayName}
            </h1>

            <p className="text-sm text-slate-300 leading-relaxed">
              {totalCount > 0
                ? `You have ${activeCount} active report${activeCount === 1 ? '' : 's'} in progress and ${resolvedCount} issue${resolvedCount === 1 ? '' : 's'} resolved across your neighborhood.`
                : 'Spot a pothole, broken streetlight, or waste overflow? Snap a photo or video to alert city crews in seconds.'}
            </p>
          </div>

          <div className="flex items-center gap-5 shrink-0">
            {/* Personal Resolution Ring */}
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
                  {loading ? '--' : `${personalRate}%`}
                </span>
              </div>
              <div>
                <p className="text-xs font-bold text-white">Resolution Rate</p>
                <p className="text-[11px] text-slate-300 mt-0.5">
                  {resolvedCount} of {totalCount} solved
                </p>
              </div>
            </div>

            <Link to="/citizen/report">
              <Button
                variant="primary"
                size="lg"
                rightIcon={ArrowRight}
                className="rounded-xl bg-white text-[#0F172A] hover:bg-slate-100 shadow-lg border-0 font-bold"
              >
                Report an Issue
              </Button>
            </Link>
          </div>
        </div>
      </motion.div>

      {/* 4 Animated KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {[
          { title: 'My Total Reports', value: loading ? '--' : totalCount, icon: FileText, tone: 'indigo' },
          { title: 'Active Progress', value: loading ? '--' : activeCount, icon: Clock, tone: 'high' },
          { title: 'Resolved Issues', value: loading ? '--' : resolvedCount, icon: CheckCircle2, tone: 'resolved' },
          { title: 'Civic Impact Score', value: loading ? '--' : `${impactPoints} pts`, icon: Award, tone: 'violet' },
        ].map((kpi, idx) => (
          <motion.div
            key={kpi.title}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: idx * 0.05 }}
          >
            <StatCard title={kpi.title} value={kpi.value} icon={kpi.icon} tone={kpi.tone} tinted />
          </motion.div>
        ))}
      </div>

      {/* Main Visual Split: Live Report Timeline + City Pulse Donut */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Recent Reports with Mini Progress Bars */}
        <Card className="lg:col-span-7">
          <CardHeader>
            <div>
              <CardTitle>Your Recent Reports</CardTitle>
              <CardDescription>Live status timeline of your latest submissions.</CardDescription>
            </div>
            <Link
              to="/citizen/reports"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#4F46E5] hover:underline shrink-0"
            >
              View all <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </CardHeader>

          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-20 rounded-2xl bg-[#F1F5F9] animate-pulse" />
              ))}
            </div>
          ) : recentList.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#CBD5E1] bg-[#F8FAFC] p-10 text-center">
              <FileText className="w-9 h-9 text-[#94A3B8] mx-auto mb-2.5" aria-hidden="true" />
              <p className="text-sm font-bold text-[#0F172A]">Your report feed is ready</p>
              <p className="text-xs text-[#64748B] mt-1 max-w-sm mx-auto">
                Once you submit a civic issue, its live photo, repair progress, and authority updates will appear right here.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {recentList.map((report) => {
                const reportKey = report._id || report.id;
                const cat = getCategoryById(report.category);
                const progress = STEP_PROGRESS[report.status] || 25;
                const isRejected = report.status === 'rejected';
                const dateLabel = report.submittedAt
                  ? new Date(report.submittedAt).toLocaleDateString()
                  : 'Recent';

                return (
                  <Link
                    key={reportKey || report.reportId}
                    to={`/citizen/reports/${reportKey}`}
                    className="block rounded-2xl border border-[#E5E9F2] bg-[#FAFBFD] hover:bg-white hover:border-[#C7D2FE] hover:shadow-[0_6px_20px_rgba(79,70,229,0.06)] p-4 transition-all group"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3.5 min-w-0">
                        {report.imageUrl ? (
                          <img
                            src={report.imageUrl}
                            alt={cat.shortLabel}
                            className="w-12 h-12 rounded-xl object-cover border border-[#E5E9F2] shrink-0"
                          />
                        ) : (
                          <div
                            className="w-12 h-12 rounded-xl flex items-center justify-center font-bold text-xs shrink-0"
                            style={{ backgroundColor: cat.bgColor, color: cat.color }}
                          >
                            {cat.shortLabel}
                          </div>
                        )}

                        <div className="min-w-0">
                          <p className="text-sm font-bold text-[#0F172A] truncate group-hover:text-[#4F46E5] transition-colors">
                            {report.title || report.description || cat.label}
                          </p>
                          <p className="text-xs text-[#64748B] flex items-center gap-1 mt-0.5 truncate">
                            <MapPin className="w-3.5 h-3.5 text-[#4F46E5] shrink-0" aria-hidden="true" />
                            <span className="truncate">{report.location}</span>
                            <span className="mx-1 text-[#CBD5E1]">•</span>
                            <span className="shrink-0">{dateLabel}</span>
                          </p>
                        </div>
                      </div>

                      <StatusBadge status={report.status} size="sm" />
                    </div>

                    {/* Visual Progress Track */}
                    <div className="mt-3 flex items-center gap-3">
                      <div className="flex-1 h-1.5 rounded-full bg-[#E2E8F0] overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-500"
                          style={{
                            width: `${progress}%`,
                            backgroundColor: isRejected
                              ? '#DC2626'
                              : progress === 100
                              ? '#059669'
                              : '#4F46E5',
                          }}
                        />
                      </div>
                      <span className="text-[11px] font-semibold text-[#64748B] tabular-nums shrink-0">
                        {isRejected ? 'Closed' : `${progress}%`}
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </Card>

        {/* Live City Pulse Donut + Citywide Transparency */}
        <Card className="lg:col-span-5 flex flex-col justify-between">
          <div>
            <CardHeader>
              <div>
                <CardTitle>Live City Pulse</CardTitle>
                <CardDescription>Real-time civic issue breakdown across the city.</CardDescription>
              </div>
              <Link
                to="/citizen/nearby"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#4F46E5] hover:underline shrink-0"
              >
                Live map <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
            </CardHeader>

            {cityCategoryData.length === 0 ? (
              <div className="h-[190px] rounded-2xl bg-[#F8FAFC] border border-dashed border-[#CBD5E1] flex items-center justify-center text-xs text-[#64748B]">
                {loading ? 'Loading live city pulse...' : 'No active city reports yet.'}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 items-center gap-4">
                <div className="h-[190px] relative">
                  <ResponsiveContainer width="100%" height={190}>
                    <PieChart>
                      <Pie
                        data={cityCategoryData}
                        innerRadius={52}
                        outerRadius={76}
                        paddingAngle={4}
                        dataKey="value"
                      >
                        {cityCategoryData.map((entry) => (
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
                      {nearbyIssues.length}
                    </span>
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-[#64748B]">
                      Mapped
                    </span>
                  </div>
                </div>

                <div className="space-y-2">
                  {cityCategoryData.map((item) => (
                    <div key={item.name} className="flex items-center justify-between text-xs">
                      <span className="flex items-center gap-2 text-[#334155] font-medium truncate">
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: item.color }}
                        />
                        <span className="truncate">{item.name}</span>
                      </span>
                      <span className="font-bold text-[#0F172A] tabular-nums">{item.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="mt-5 pt-4 border-t border-[#E5E9F2] grid grid-cols-2 gap-3">
            <div className="rounded-xl bg-[#F8FAFC] px-3.5 py-2.5">
              <p className="text-[11px] font-semibold text-[#64748B]">Citywide Reported</p>
              <p className="font-[Manrope] text-lg font-extrabold text-[#0F172A] tabular-nums mt-0.5">
                {cityStats.totalReported}
              </p>
            </div>
            <div className="rounded-xl bg-[#ECFDF5] px-3.5 py-2.5">
              <p className="text-[11px] font-semibold text-[#059669]">Citywide Solved</p>
              <p className="font-[Manrope] text-lg font-extrabold text-[#065F46] tabular-nums mt-0.5">
                {cityStats.totalSolved}
              </p>
            </div>
          </div>
        </Card>
      </div>

      {/* Community Nearby Spotlight Strip */}
      {nearbySpotlight.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-[Manrope] text-base font-bold text-[#0F172A]">
                Neighborhood Activity
              </h2>
              <p className="text-xs text-[#64748B]">
                Recent issues reported by fellow citizens in your area.
              </p>
            </div>
            <Link
              to="/citizen/nearby"
              className="text-xs font-semibold text-[#4F46E5] hover:underline"
            >
              Explore nearby →
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {nearbySpotlight.map((item) => {
              const cat = getCategoryById(item.category);
              const votes = item.priorityFactors?.citizenConfirmations ?? item.confirmations ?? 0;

              return (
                <Link
                  key={item._id || item.id || item.incidentId}
                  to="/citizen/nearby"
                  className="block rounded-2xl border border-[#E5E9F2] bg-white hover:border-[#C7D2FE] hover:shadow-md p-4 transition-all"
                >
                  <div className="flex items-center justify-between gap-2 mb-2.5">
                    <span
                      className="px-2.5 py-0.5 rounded-full text-[11px] font-bold"
                      style={{ backgroundColor: cat.bgColor, color: cat.color }}
                    >
                      {cat.shortLabel}
                    </span>
                    <StatusBadge status={item.status} size="sm" />
                  </div>
                  <p className="text-sm font-bold text-[#0F172A] line-clamp-1">
                    {item.title || item.description || cat.label}
                  </p>
                  <div className="mt-2 flex items-center justify-between gap-2 text-xs text-[#64748B]">
                    <span className="truncate flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-[#4F46E5] shrink-0" aria-hidden="true" />
                      <span className="truncate">{item.location}</span>
                    </span>
                    <span className="inline-flex items-center gap-1 font-semibold text-[#334155] shrink-0 tabular-nums">
                      <ThumbsUp className="w-3 h-3 text-[#4F46E5]" aria-hidden="true" />
                      {votes}
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

export default CitizenOverviewPage;