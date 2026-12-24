import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  MapPin,
  Calendar,
  CheckCircle2,
  Clock,
  Sparkles,
  FileText,
} from 'lucide-react';
import { PageHeader } from '../../components/common/PageHeader.jsx';
import { Card } from '../../components/common/Card.jsx';
import { Button } from '../../components/common/Button.jsx';
import { StatusBadge } from '../../components/common/StatusBadge.jsx';
import { PriorityBadge } from '../../components/common/PriorityBadge.jsx';
import { LoadingSpinner } from '../../components/common/LoadingSpinner.jsx';
import { getCategoryById } from '../../constants/categories.js';
import { getStatusMeta } from '../../constants/statuses.js';
import { reportService } from '../../services/reportService.js';
import { cn } from '../../utils/cn.js';

const WORKFLOW_STEPS = [
  { id: 'submitted', label: 'Submitted', note: 'Report logged with evidence media.' },
  { id: 'under_review', label: 'Under Review', note: 'Reviewed by municipal triage team.' },
  { id: 'assigned', label: 'Assigned', note: 'Assigned to the responsible department.' },
  { id: 'in_progress', label: 'In Progress', note: 'Field crew is actively resolving the issue.' },
  { id: 'resolved', label: 'Resolved', note: 'Issue resolved and verified.' },
];

export function ReportDetailPage() {
  const { id } = useParams();
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    reportService
      .getReportById(id)
      .then((res) => {
        if (active) setReport(res);
      })
      .catch((err) => {
        if (active) setError(err.message || 'Could not load report details.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="py-16 flex justify-center">
        <LoadingSpinner size="lg" showLabel label="Loading report details..." />
      </div>
    );
  }

  if (error || !report) {
    return (
      <div className="max-w-3xl space-y-4">
        <Link to="/citizen/reports">
          <Button variant="outline" size="sm" leftIcon={ArrowLeft}>
            Back to My Reports
          </Button>
        </Link>
        <Card className="p-8 text-center space-y-2">
          <p className="font-[Manrope] text-lg font-bold text-[#0F172A]">Report unavailable</p>
          <p className="text-sm text-[#64748B]">{error || 'Report could not be found.'}</p>
        </Card>
      </div>
    );
  }

  const category = getCategoryById(report.category);
  const statusMeta = getStatusMeta(report.status);
  const currentStep = statusMeta.step || 1;
  const code = report.reportId || report.id || id;
  const coords =
    typeof report.latitude === 'number' && typeof report.longitude === 'number'
      ? `${report.latitude.toFixed(4)}°, ${report.longitude.toFixed(4)}°`
      : report.coordinates || 'Coordinates recorded';
  const submittedText =
    report.date ||
    (report.submittedAt ? new Date(report.submittedAt).toLocaleString() : 'Recently submitted');
  const priorityScore = report.incidentId?.priorityScore ?? report.score;
  const aiConf = report.aiAnalysis?.confidence ?? report.aiConfidence;

  const galleryImages = Array.isArray(report.media) && report.media.length > 0
    ? report.media.filter((m) => m.type === 'image').map((m) => m.url)
    : report.imageUrl
    ? [report.imageUrl]
    : [];
  const attachedVideo =
    report.videoUrl ||
    (Array.isArray(report.media) ? report.media.find((m) => m.type === 'video')?.url : '');

  return (
    <div className="space-y-6 max-w-5xl">
      <PageHeader
        eyebrow="Citizen Report"
        title={`${code} · ${report.title || category.label}`}
        description={`${category.label} · ${report.location}`}
        actions={
          <Link to="/citizen/reports">
            <Button variant="outline" size="sm" leftIcon={ArrowLeft}>
              Back to My Reports
            </Button>
          </Link>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 space-y-6">
          <Card className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={report.status} />
              {typeof priorityScore === 'number' && (
                <PriorityBadge score={priorityScore} showScore />
              )}
              {typeof aiConf === 'number' && aiConf > 0 && (
                <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full bg-[#EEF2FF] text-[#4F46E5]">
                  <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                  AI Confidence: {aiConf > 1 ? Math.round(aiConf) : Math.round(aiConf * 100)}%
                </span>
              )}
            </div>

            {galleryImages.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {galleryImages.map((src, idx) => (
                  <div
                    key={idx}
                    className={cn(
                      'rounded-2xl overflow-hidden border border-[#E5E9F2] bg-[#0F172A]',
                      galleryImages.length === 1 && 'sm:col-span-2'
                    )}
                  >
                    <img
                      src={src}
                      alt={`Evidence ${idx + 1} for ${code}`}
                      className="w-full max-h-72 object-contain mx-auto"
                    />
                  </div>
                ))}
              </div>
            )}

            {attachedVideo && (
              <div className="rounded-2xl overflow-hidden border border-[#E5E9F2] bg-[#0F172A]">
                <video src={attachedVideo} controls className="w-full max-h-72 bg-black" />
              </div>
            )}

            {galleryImages.length === 0 && !attachedVideo && (
              <div className="rounded-2xl bg-[#0F172A] aspect-[16/9] flex items-center justify-center text-xs text-slate-300">
                Evidence preview for {code}
              </div>
            )}

            <p className="text-sm text-[#334155] leading-relaxed">{report.description}</p>

            {report.notes && (
              <div className="rounded-xl bg-[#F8FAFC] border border-[#E5E9F2] p-3 text-xs text-[#475569] flex items-start gap-2">
                <FileText className="w-4 h-4 text-[#4F46E5] shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  <strong className="text-[#0F172A]">Notes: </strong>
                  {report.notes}
                </span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 border-t border-[#E5E9F2] text-xs text-[#64748B]">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[#4F46E5] shrink-0" aria-hidden="true" />
                <span>{coords}</span>
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-[#4F46E5] shrink-0" aria-hidden="true" />
                <span>{submittedText}</span>
              </div>
            </div>
          </Card>
        </div>

        <Card className="lg:col-span-5 h-fit space-y-4">
          <h2 className="font-[Manrope] text-base font-bold text-[#0F172A] flex items-center gap-2">
            <Clock className="w-4 h-4 text-[#4F46E5]" aria-hidden="true" />
            Resolution Progress
          </h2>

          {report.status === 'rejected' ? (
            <div className="rounded-xl bg-[#FEF2F2] border border-[#FECACA] p-4 text-xs text-[#B91C1C]">
              This report was marked as <strong>Rejected</strong> during review.
            </div>
          ) : (
            <ol className="space-y-4">
              {WORKFLOW_STEPS.map((step, idx) => {
                const stepNum = idx + 1;
                const completed = stepNum <= currentStep;
                return (
                  <li key={step.id} className="flex items-start gap-3">
                    <div
                      className={cn(
                        'w-6 h-6 rounded-full flex items-center justify-center shrink-0 mt-0.5',
                        completed
                          ? 'bg-[#ECFDF5] text-[#10B981]'
                          : 'bg-[#F1F5F9] text-[#94A3B8]'
                      )}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                    </div>
                    <div>
                      <p
                        className={cn(
                          'text-sm font-semibold',
                          completed ? 'text-[#0F172A]' : 'text-[#94A3B8]'
                        )}
                      >
                        {step.label}
                      </p>
                      <p className="text-xs text-[#64748B] mt-0.5">{step.note}</p>
                    </div>
                  </li>
                );
              })}
            </ol>
          )}
        </Card>
      </div>
    </div>
  );
}

export default ReportDetailPage;