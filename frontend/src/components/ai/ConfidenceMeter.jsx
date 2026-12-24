import React from 'react';

export function ConfidenceMeter({ label, confidence = 0 }) {
  const safe = Math.max(0, Math.min(100, Number(confidence) || 0));

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-xs">
        <span className="font-semibold text-[#153B35]">{label}</span>
        <span className="font-mono text-[#687871]">{safe}%</span>
      </div>
      <div className="w-full h-2 rounded-full bg-[#EAF0EC] overflow-hidden">
        <div
          className="h-full rounded-full bg-[#2F7667] transition-all duration-300"
          style={{ width: `${safe}%` }}
        />
      </div>
    </div>
  );
}

export default ConfidenceMeter;