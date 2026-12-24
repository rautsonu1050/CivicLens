import React from 'react';
import { cn } from '../../utils/cn.js';

export function ChartCard({
  title,
  description,
  actions,
  children,
  footer,
  height = 280,
  className,
}) {
  return (
    <section
      className={cn(
        'bg-white rounded-2xl border border-[#E5E9F2] p-6 shadow-[0_2px_10px_rgba(15,23,42,0.03)] flex flex-col',
        className
      )}
    >
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 mb-5">
        <div className="min-w-0">
          <h3 className="font-[Manrope] text-base font-bold text-[#0F172A]">{title}</h3>
          {description && (
            <p className="mt-0.5 text-xs text-[#64748B] leading-relaxed">{description}</p>
          )}
        </div>
        {actions && <div className="flex items-center gap-2 shrink-0">{actions}</div>}
      </div>

      <div className="w-full" style={{ minHeight: height }}>
        {children}
      </div>

      {footer && (
        <div className="mt-4 pt-3 border-t border-[#E5E9F2] text-xs text-[#64748B]">
          {footer}
        </div>
      )}
    </section>
  );
}

export default ChartCard;