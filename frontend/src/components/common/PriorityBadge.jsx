import React from 'react';
import { getPriorityMeta, getPriorityByScore } from '../../constants/priorities.js';
import { cn } from '../../utils/cn.js';

const SIZE_CLASSES = {
  sm: 'px-2 py-0.5 text-[11px] gap-1.5',
  md: 'px-2.5 py-1 text-xs gap-1.5',
};

export function PriorityBadge({
  priority,
  score,
  showScore = false,
  size = 'md',
  className,
}) {
  const meta =
    typeof score === 'number' ? getPriorityByScore(score) : getPriorityMeta(priority);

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
      <span
        className="w-1.5 h-1.5 rounded-full shrink-0"
        style={{ backgroundColor: meta.dotColor }}
        aria-hidden="true"
      />
      <span>{meta.label}</span>
      {showScore && typeof score === 'number' && (
        <span className="font-mono opacity-80">· {score}</span>
      )}
    </span>
  );
}

export default PriorityBadge;