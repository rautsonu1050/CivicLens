import React from 'react';
import { CircleMarker } from 'react-leaflet';
import { getPriorityMeta } from '../../constants/priorities.js';
import { IssuePopup } from './IssuePopup.jsx';

export function IssueMarker({ issue, onSelect }) {
  const color = getPriorityMeta(issue.priority).dotColor;

  return (
    <CircleMarker
      center={[issue.lat, issue.lng]}
      radius={issue.priority === 'critical' ? 12 : 9}
      pathOptions={{ color, fillColor: color, fillOpacity: 0.78, weight: 2 }}
      eventHandlers={onSelect ? { click: () => onSelect(issue) } : undefined}
    >
      <IssuePopup issue={issue} />
    </CircleMarker>
  );
}

export default IssueMarker;