import React from 'react';
import { MapPin, Users } from 'lucide-react';
import { Card } from '../common/Card.jsx';
import { StatusBadge } from '../common/StatusBadge.jsx';
import { PriorityBadge } from '../common/PriorityBadge.jsx';
import { getCategoryById } from '../../constants/categories.js';

export function IncidentCard({ incident, onClick }) {
  const cat = getCategoryById(incident.category);

  return (
    <Card interactive={Boolean(onClick)} onClick={onClick} padding="sm" className="space-y-3">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-[11px] font-mono text-[#91A099]">
            {incident.id} · {cat.shortLabel}
          </p>
          <h4 className="font-[Manrope] text-sm font-bold text-[#153B35] truncate">
            {incident.title}
          </h4>
        </div>
        <PriorityBadge score={incident.score} showScore size="sm" />
      </div>

      <div className="flex items-center justify-between text-xs text-[#687871]">
        <span className="inline-flex items-center gap-1 truncate">
          <MapPin className="w-3.5 h-3.5 text-[#2F7667] shrink-0" />
          <span className="truncate">{incident.location}</span>
        </span>
        {typeof incident.confirmations === 'number' && (
          <span className="inline-flex items-center gap-1 shrink-0">
            <Users className="w-3.5 h-3.5 text-[#438BC5]" />
            {incident.confirmations}
          </span>
        )}
      </div>

      <StatusBadge status={incident.status} size="sm" />
    </Card>
  );
}

export default IncidentCard;