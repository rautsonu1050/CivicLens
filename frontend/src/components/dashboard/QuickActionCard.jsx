import React from 'react';
import { ArrowRight } from 'lucide-react';
import { Card } from '../common/Card.jsx';

export function QuickActionCard({ icon: Icon, title, description, onClick }) {
  return (
    <Card interactive onClick={onClick} padding="sm" className="flex items-center gap-3.5">
      {Icon && (
        <div className="w-10 h-10 rounded-xl bg-[#E6F4EE] text-[#2F7667] flex items-center justify-center shrink-0">
          <Icon className="w-5 h-5" aria-hidden="true" />
        </div>
      )}
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-[#153B35]">{title}</p>
        {description && (
          <p className="text-xs text-[#687871] truncate">{description}</p>
        )}
      </div>
      <ArrowRight className="w-4 h-4 text-[#91A099] shrink-0" aria-hidden="true" />
    </Card>
  );
}

export default QuickActionCard;