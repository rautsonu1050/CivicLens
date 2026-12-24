import React from 'react';
import { Popup } from 'react-leaflet';
import { getCategoryById } from '../../constants/categories.js';

export function IssuePopup({ issue }) {
  return (
    <Popup>
      <div className="min-w-[180px] space-y-1">
        <p className="text-xs font-mono text-[#687871]">{issue.id}</p>
        <p className="text-sm font-semibold text-[#153B35]">{issue.title}</p>
        <p className="text-xs text-[#687871]">
          {getCategoryById(issue.category).shortLabel} · Score {issue.score}
        </p>
      </div>
    </Popup>
  );
}

export default IssuePopup;