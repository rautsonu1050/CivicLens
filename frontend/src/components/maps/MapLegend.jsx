import React from 'react';
import { Card } from '../common/Card.jsx';
import { PRIORITY_OPTIONS } from '../../constants/priorities.js';

export function MapLegend() {
  return (
    <Card padding="sm" className="space-y-2.5">
      <h3 className="text-xs font-bold uppercase tracking-wider text-[#687871]">
        Severity Legend
      </h3>
      <div className="space-y-2">
        {PRIORITY_OPTIONS.map((p) => (
          <div key={p.id} className="flex items-center justify-between text-xs">
            <span className="inline-flex items-center gap-2 text-[#26332F]">
              <span
                className="w-2.5 h-2.5 rounded-full"
                style={{ backgroundColor: p.dotColor }}
              />
              {p.label}
            </span>
            <span className="font-mono text-[#91A099]">
              {p.minScore}–{p.maxScore}
            </span>
          </div>
        ))}
      </div>
    </Card>
  );
}

export default MapLegend;