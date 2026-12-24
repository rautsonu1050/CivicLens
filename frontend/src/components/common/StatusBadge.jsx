import React from 'react';
import { getStatusMeta } from '../../constants/statuses.js';
import { cn } from '../../utils/cn.js';

const SIZE_CLASSES = {
  sm: 'px-2 py-0.5 text-[11px] gap-1.5',
  md: 'px-2.5 py-1 text-xs gap-1.5',
};

export function StatusBadge({ status, size = 'md', showDot = true, className }) {
  const meta = getStatusMeta(status);

  return (
    <span
      className={cn(
        'inline-flex items-center font-semibold rounded-full border whitespace-nowrap leading-none',
        SIZE_CLASSES[size] || SIZE_CLASSES.md,
        className
      )}
      style={{
        color: meta.color,
        backgroundColor: meta.bgColor,
        borderColor: meta.borderColor,
      }}
      title={meta.description}
    >
      {showDot && (
        <span
          className="w-1.5 h-1.5 rounded-full shrink-0"
          style={{ backgroundColor: meta.dotColor }}
          aria-hidden="true"
        />
      )}
      {meta.label}
    </span>
  );
}

export default StatusBadge;