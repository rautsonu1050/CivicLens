import React from 'react';
import { cn } from '../../utils/cn.js';

export function PageHeader({ eyebrow, title, description, actions, className }) {
  return (
    <div
      className={cn(
        'flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6',
        className
      )}
    >
      <div className="min-w-0">
        {eyebrow && (
          <p className="text-xs font-bold uppercase tracking-wider text-[#4F46E5] mb-1">
            {eyebrow}
          </p>
        )}
        <h1 className="font-[Manrope] text-2xl sm:text-[28px] font-bold tracking-tight text-[#0F172A] leading-tight">
          {title}
        </h1>
        {description && (
          <p className="mt-1.5 text-sm text-[#64748B] max-w-2xl leading-relaxed">
            {description}
          </p>
        )}
      </div>

      {actions && (
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">{actions}</div>
      )}
    </div>
  );
}

export default PageHeader;