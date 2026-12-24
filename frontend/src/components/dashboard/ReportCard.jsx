import React from 'react';
import { MapPin, Calendar } from 'lucide-react';
import { Card } from '../common/Card.jsx';
import { StatusBadge } from '../common/StatusBadge.jsx';
import { PriorityBadge } from '../common/PriorityBadge.jsx';
import { getCategoryById } from '../../constants/categories.js';

export function ReportCard({ report, onClick }) {
  const cat = getCategoryById(report.category);

  return (
    <Card interactive={Boolean(onClick)} onClick={onClick} padding="sm" className="space-y-2.5">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-[11px] font-mono text-[#91A099]">
            {report.id} · {cat.shortLabel}
          </p>
          <h4 className="font-[Manrope] text-sm font-bold text-[#153B35] truncate">
            {report.title}
          </h4>
        </div>
        <StatusBadge status={report.status} size="sm" />
      </div>

      <div className="flex flex-wrap items-center gap-3 text-xs text-[#687871]">
        <span className="inline-flex items-center gap-1">
          <MapPin className="w-3.5 h-3.5 text-[#2F7667]" />
          {report.location}
        </span>
        {report.date && (
          <span className="inline-flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5 text-[#2F7667]" />
            {report.date}
          </span>
        )}
      </div>

      {typeof report.score === 'number' && (
        <PriorityBadge score={report.score} size="sm" />
      )}
    </Card>
  );
}

export default ReportCard;