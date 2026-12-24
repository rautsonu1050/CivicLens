import React from 'react';
import { Inbox } from 'lucide-react';
import { cn } from '../../utils/cn.js';
import { Button } from './Button.jsx';

export function EmptyState({
  icon: Icon = Inbox,
  title = 'No results found',
  description = 'Try adjusting your search or filter criteria.',
  actionLabel,
  onAction,
  actionVariant = 'primary',
  className,
}) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center text-center py-12 px-6 rounded-2xl border border-dashed border-[#CBD5E1] bg-[#F8FAFC]',
        className
      )}
    >
      <div className="w-12 h-12 rounded-2xl bg-[#EEF2FF] text-[#4F46E5] flex items-center justify-center mb-4">
        <Icon className="w-6 h-6" aria-hidden="true" />
      </div>
      <h3 className="font-[Manrope] text-base font-bold text-[#0F172A]">{title}</h3>
      {description && (
        <p className="mt-1.5 text-sm text-[#64748B] max-w-sm leading-relaxed">{description}</p>
      )}
      {actionLabel && onAction && (
        <div className="mt-5">
          <Button variant={actionVariant} size="sm" onClick={onAction}>
            {actionLabel}
          </Button>
        </div>
      )}
    </div>
  );
}

export default EmptyState;