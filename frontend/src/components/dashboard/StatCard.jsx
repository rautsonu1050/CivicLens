import React from 'react';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { cn } from '../../utils/cn.js';

const ICON_TONES = {
  indigo: 'bg-[#E0E7FF] text-[#4F46E5]',
  violet: 'bg-[#EDE9FE] text-[#7C3AED]',
  blue: 'bg-[#DBEAFE] text-[#2563EB]',
  forest: 'bg-[#E0E7FF] text-[#4F46E5]',
  teal: 'bg-[#DBEAFE] text-[#2563EB]',
  critical: 'bg-[#FEE2E2] text-[#DC2626]',
  high: 'bg-[#FEF3C7] text-[#D97706]',
  medium: 'bg-[#DBEAFE] text-[#2563EB]',
  resolved: 'bg-[#D1FAE5] text-[#059669]',
};

const SURFACE_TONES = {
  indigo: 'bg-gradient-to-br from-[#F5F7FF] to-white border-[#E0E7FF]',
  violet: 'bg-gradient-to-br from-[#F8F5FF] to-white border-[#EDE9FE]',
  blue: 'bg-gradient-to-br from-[#EFF6FF] to-white border-[#DBEAFE]',
  forest: 'bg-gradient-to-br from-[#F5F7FF] to-white border-[#E0E7FF]',
  teal: 'bg-gradient-to-br from-[#EFF6FF] to-white border-[#DBEAFE]',
  critical: 'bg-gradient-to-br from-[#FEF2F2] to-white border-[#FECACA]',
  high: 'bg-gradient-to-br from-[#FFFBEB] to-white border-[#FDE68A]',
  medium: 'bg-gradient-to-br from-[#EFF6FF] to-white border-[#DBEAFE]',
  resolved: 'bg-gradient-to-br from-[#ECFDF5] to-white border-[#A7F3D0]',
};

export function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  tone = 'indigo',
  tinted = false,
  trend,
  trendDirection = 'neutral',
  className,
}) {
  const TrendIcon =
    trendDirection === 'up'
      ? TrendingUp
      : trendDirection === 'down'
      ? TrendingDown
      : Minus;

  const trendClasses =
    trendDirection === 'up'
      ? 'bg-[#ECFDF5] text-[#059669]'
      : trendDirection === 'down'
      ? 'bg-[#FEF2F2] text-[#DC2626]'
      : 'bg-[#F1F5F9] text-[#475569]';

  return (
    <div
      className={cn(
        'rounded-2xl border p-5 shadow-[0_2px_10px_rgba(15,23,42,0.03)] transition-all duration-150 hover:shadow-[0_8px_22px_rgba(15,23,42,0.06)]',
        tinted ? SURFACE_TONES[tone] || SURFACE_TONES.indigo : 'bg-white border-[#E5E9F2]',
        className
      )}
    >
      <div className="flex items-center gap-3.5">
        {Icon && (
          <div
            className={cn(
              'w-11 h-11 rounded-xl flex items-center justify-center shrink-0',
              ICON_TONES[tone] || ICON_TONES.indigo
            )}
          >
            <Icon className="w-5 h-5" aria-hidden="true" />
          </div>
        )}
        <div className="min-w-0">
          <p className="font-[Manrope] text-2xl sm:text-[26px] font-extrabold text-[#0F172A] tabular-nums leading-none">
            {value}
          </p>
          <p className="mt-1.5 text-xs font-semibold text-[#64748B] truncate">{title}</p>
        </div>
      </div>

      {(trend || subtitle) && (
        <div className="mt-3.5 pt-3 border-t border-[#E5E9F2]/70 flex items-center gap-2 flex-wrap">
          {trend && (
            <span
              className={cn(
                'inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold whitespace-nowrap',
                trendClasses
              )}
            >
              <TrendIcon className="w-3 h-3" aria-hidden="true" />
              {trend}
            </span>
          )}
          {subtitle && (
            <span className="text-xs text-[#64748B] truncate">{subtitle}</span>
          )}
        </div>
      )}
    </div>
  );
}

export default StatCard;