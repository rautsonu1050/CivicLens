import React, { useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import {
  CheckCircle2,
  FileText,
  FolderOpen,
  Building2,
  Download,
  MapPin,
  ExternalLink,
} from 'lucide-react';
import { PageHeader } from '../../components/common/PageHeader.jsx';
import { Button } from '../../components/common/Button.jsx';
import { Card, CardHeader, CardTitle, CardDescription } from '../../components/common/Card.jsx';
import { ChartCard } from '../../components/dashboard/ChartCard.jsx';
import { StatCard } from '../../components/dashboard/StatCard.jsx';
import { getCategoryById } from '../../constants/categories.js';
import { analyticsService } from '../../services/analyticsService.js';
import { incidentService } from '../../services/incidentService.js';
import { departmentService } from '../../services/departmentService.js';
import { exportToCSV } from '../../utils/exportData.js';

const SEVERITY_COLORS = {
  critical: '#DC2626',
  high: '#D97706',
  medium: '#2563EB',
  low: '#64748B',
};

export function AnalyticsPage() {
  const [overview, setOverview] = useState({
    totalIncidents: 0,
    openIncidents: 0,
    criticalIncidents: 0,
    resolvedIncidents: 0,
    resolutionRate: 0,
  });
  const [severities, setSeverities] = useState([]);
  const [incidents, setIncidents] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [hotspots, setHotspots] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function loadAnalytics() {
      setLoading(true);
      const [ovRes, sevRes, incRes, deptRes, hotRes] = await Promise.allSettled([
        analyticsService.getOverview(),
        analyticsService.getSeverityBreakdown(),
        incidentService.list({ limit: 100 }),
        departmentService.list(),
        analyticsService.getHotspots(),
      ]);

      if (!active) return;

      if (ovRes.status === 'fulfilled' && ovRes.value) {
        setOverview((prev) => ({ ...prev, ...ovRes.value }));
      }
      if (sevRes.status === 'fulfilled' && Array.isArray(sevRes.value)) {
        setSeverities(sevRes.value);
      }
      if (incRes.status === 'fulfilled' && Array.isArray(incRes.value)) {
        setIncidents(incRes.value);
      }
      if (deptRes.status === 'fulfilled' && Array.isArray(deptRes.value)) {
        setDepartments(deptRes.value);
      }
      if (hotRes.status === 'fulfilled' && Array.isArray(hotRes.value)) {
        setHotspots(hotRes.value);
      }
      setLoading(false);
    }

    loadAnalytics();
    return () => {
      active = false;
    };
  }, []);

  const categoryBreakdown = useMemo(() => {
    const map = {};
    incidents.forEach((inc) => {
      const cat = inc.category || 'other';
      if (!map[cat]) {
        map[cat] = {
          name: getCategoryById(cat).shortLabel,
          resolved: 0,
          active: 0,
        };
      }
      if (inc.status === 'resolved') map[cat].resolved += 1;
      else if (inc.status !== 'rejected') map[cat].active += 1;
    });
    return Object.values(map);
  }, [incidents]);

  const prioritySplit = useMemo(() => {
    return severities
      .map((s) => ({
        name: s.severity ? s.severity.charAt(0).toUpperCase() + s.severity.slice(1) : 'Unknown',
        value: s.count || 0,
        color: SEVERITY_COLORS[s.severity] || '#64748B',
      }))
      .filter((item) => item.value > 0);
  }, [severities]);

  const deptChartData = useMemo(() => {
    return departments.map((d) => ({
      name: (d.departmentName || d.name || '').split(' ')[0],
      open: d.openCount || 0,
      resolved: d.resolvedCount || 0,
    }));
  }, [departments]);

  const handleExportReport = () => {
    if (!categoryBreakdown.length) {
      toast.info('No live analytics data to export yet.');
      return;
    }
    exportToCSV(categoryBreakdown, 'civiclens-analytics-summary.csv');
    toast.success('Analytics summary exported.');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Authority Intelligence"
        title="Civic Analytics"
        description="Live city resolution performance, severity mix, department workload, and hotspot clusters."
        actions={
          <Button variant="outline" size="sm" leftIcon={Download} onClick={handleExportReport}>
            Export CSV
          </Button>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Resolution Rate"
          value={loading ? '--' : `${overview.resolutionRate || 0}%`}
          icon={CheckCircle2}
          tone="resolved"
          subtitle={`${overview.resolvedIncidents} resolved`}
          tinted
        />
        <StatCard
          title="Total Incidents"
          value={loading ? '--' : overview.totalIncidents}
          icon={FileText}
          tone="indigo"
          tinted
        />
        <StatCard
          title="Active Open Queue"
          value={loading ? '--' : overview.openIncidents}
          icon={FolderOpen}
          tone="high"
          subtitle={`${overview.criticalIncidents} critical`}
          tinted
        />
        <StatCard
          title="Active Departments"
          value={loading ? '--' : departments.length}
          icon={Building2}
          tone="blue"
          subtitle="configured teams"
          tinted
        />
      </div>

      {/* Row 1: Category Resolved vs Active + Priority Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <ChartCard
          className="lg:col-span-8"
          title="Resolved vs Active by Category"
          description="Live municipal resolution progress grouped by civic issue type."
          height={270}
        >
          {categoryBreakdown.length === 0 ? (
            <div className="h-[270px] flex items-center justify-center text-sm text-[#64748B]">
              {loading ? 'Loading category data...' : 'No incident records yet.'}
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={270}>
              <BarChart data={categoryBreakdown} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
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
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="resolved" name="Resolved" fill="#059669" radius={[6, 6, 0, 0]} />
                <Bar dataKey="active" name="Active Queue" fill="#4F46E5" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </ChartCard>

        <ChartCard
          className="lg:col-span-4"
          title="Severity Distribution"
          description="All incidents grouped by triage band."
          height={270}
        >
          {prioritySplit.length === 0 ? (
            <div className="h-[270px] flex items-center justify-center text-sm text-[#64748B]">
              {loading ? 'Loading severities...' : 'No severity data yet.'}
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={270}>
              <PieChart>
                <Pie
                  data={prioritySplit}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="45%"
                  innerRadius={54}
                  outerRadius={84}
                  paddingAngle={4}
                >
                  {prioritySplit.map((entry) => (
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
                <Legend wrapperStyle={{ fontSize: '12px' }} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </ChartCard>
      </div>

      {/* Row 2: Department Workload + Hotspot Zones */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <ChartCard
          className="lg:col-span-7"
          title="Department Assigned Workload"
          description="Assigned open vs resolved incidents per municipal department."
          height={250}
        >
          {deptChartData.length === 0 ? (
            <div className="h-[250px] flex items-center justify-center text-sm text-[#64748B]">
              {loading ? 'Loading departments...' : 'No department metrics available.'}
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={deptChartData} margin={{ top: 8, right: 16, left: -16, bottom: 0 }}>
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
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="open" name="Open Assigned" fill="#D97706" radius={[6, 6, 0, 0]} />
                <Bar dataKey="resolved" name="Resolved" fill="#059669" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </ChartCard>

        <Card className="lg:col-span-5 space-y-4">
          <CardHeader>
            <div>
              <CardTitle>Top Density Hotspots</CardTitle>
              <CardDescription>~1.1 km clustered zones with highest report density.</CardDescription>
            </div>
          </CardHeader>

          {hotspots.length === 0 ? (
            <p className="text-xs text-[#64748B] py-8 text-center">
              {loading ? 'Analyzing geospatial clusters...' : 'No hotspots clustered yet.'}
            </p>
          ) : (
            <div className="divide-y divide-[#E5E9F2]">
              {hotspots.slice(0, 5).map((h, idx) => (
                <div key={idx} className="py-3 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-8 h-8 rounded-xl bg-[#EEF2FF] text-[#4F46E5] flex items-center justify-center shrink-0">
                      <MapPin className="w-4 h-4" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#0F172A] font-mono">
                        {Number(h.latitude).toFixed(2)}°, {Number(h.longitude).toFixed(2)}°
                      </p>
                      <p className="text-[11px] text-[#64748B]">
                        {h.count} reports · {h.unresolvedCount} active · Avg score {h.avgPriority}
                      </p>
                    </div>
                  </div>
                  <a
                    href={`https://www.google.com/maps?q=${h.latitude},${h.longitude}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#4F46E5] hover:underline shrink-0"
                  >
                    Map <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}

export default AnalyticsPage;