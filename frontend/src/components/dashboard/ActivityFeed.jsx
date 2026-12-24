import React from 'react';
import { Clock } from 'lucide-react';
import { Card } from '../common/Card.jsx';

export function ActivityFeed({ title = 'Recent Activity', items = [] }) {
  return (
    <Card className="space-y-4">
      <h3 className="font-[Manrope] text-base font-bold text-[#153B35] flex items-center gap-2">
        <Clock className="w-4 h-4 text-[#2F7667]" aria-hidden="true" />
        {title}
      </h3>
      <ul className="divide-y divide-[#E1E9E4]">
        {items.map((item, idx) => (
          <li key={item.id || idx} className="py-3 first:pt-0 last:pb-0">
            <p className="text-sm font-medium text-[#153B35]">{item.title}</p>
            {item.description && (
              <p className="text-xs text-[#687871] mt-0.5">{item.description}</p>
            )}
            {item.time && (
              <p className="text-[11px] text-[#91A099] mt-1">{item.time}</p>
            )}
          </li>
        ))}
      </ul>
    </Card>
  );
}

export default ActivityFeed;