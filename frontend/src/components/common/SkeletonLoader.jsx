import React from 'react';
import { cn } from '../../utils/cn.js';

export function Skeleton({ className }) {
  return (
    <div
      aria-hidden="true"
      className={cn('rounded-lg bg-[#EAF0EC] animate-pulse', className)}
    />
  );
}

export function SkeletonCard({ className }) {
  return (
    <div
      className={cn(
        'bg-white rounded-2xl border border-[#E1E9E4] p-5 space-y-3',
        className
      )}
    >
      <div className="flex items-center gap-3">
        <Skeleton className="w-10 h-10 rounded-xl shrink-0" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-3.5 w-1/2" />
          <Skeleton className="h-3 w-1/3" />
        </div>
      </div>
      <Skeleton className="h-3 w-full" />
      <Skeleton className="h-3 w-4/5" />
    </div>
  );
}

export function SkeletonTable({ rows = 5, columns = 4, className }) {
  return (
    <div
      className={cn(
        'bg-white rounded-2xl border border-[#E1E9E4] overflow-hidden',
        className
      )}
    >
      <div className="px-5 py-3.5 border-b border-[#E1E9E4] bg-[#F4F7F5]/60 flex gap-4">
        {Array.from({ length: columns }).map((_, idx) => (
          <Skeleton key={idx} className="h-3 flex-1" />
        ))}
      </div>
      <div className="divide-y divide-[#E1E9E4]">
        {Array.from({ length: rows }).map((_, rowIdx) => (
          <div key={rowIdx} className="px-5 py-4 flex items-center gap-4">
            {Array.from({ length: columns }).map((__, colIdx) => (
              <Skeleton
                key={colIdx}
                className={cn('h-3.5 flex-1', colIdx === 0 && 'max-w-[120px]')}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export default Skeleton;