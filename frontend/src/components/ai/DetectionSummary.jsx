import React from 'react';
import { Card } from '../common/Card.jsx';
import { PriorityBadge } from '../common/PriorityBadge.jsx';
import { ConfidenceMeter } from './ConfidenceMeter.jsx';

export function DetectionSummary({ categoryLabel, confidence, severity, explanation }) {
  return (
    <Card padding="sm" className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <h4 className="font-[Manrope] text-sm font-bold text-[#153B35]">
          {categoryLabel}
        </h4>
        {severity && <PriorityBadge priority={severity} size="sm" />}
      </div>
      <ConfidenceMeter label="Detection Confidence" confidence={confidence} />
      {explanation && (
        <p className="text-xs text-[#687871] leading-relaxed">{explanation}</p>
      )}
    </Card>
  );
}

export default DetectionSummary;