import React from 'react';
import { Loader2 } from 'lucide-react';
import { cn } from '../../utils/cn.js';

const SIZE_CLASSES = {
  sm: 'w-4 h-4',
  md: 'w-6 h-6',
  lg: 'w-9 h-9',
};

export function LoadingSpinner({
  size = 'md',
  label = 'Loading...',
  showLabel = false,
  fullScreen = false,
  className,
}) {
  const spinner = (
    <div
      role="status"
      aria-live="polite"
      className={cn('inline-flex flex-col items-center justify-center gap-2.5', className)}
    >
      <Loader2
        className={cn('animate-spin text-[#2F7667]', SIZE_CLASSES[size] || SIZE_CLASSES.md)}
        aria-hidden="true"
      />
      {showLabel ? (
        <span className="text-xs font-medium text-[#687871]">{label}</span>
      ) : (
        <span className="sr-only">{label}</span>
      )}
    </div>
  );

  if (fullScreen) {
    return (
      <div className="fixed inset-0 z-50 bg-[#F4F7F5]/80 backdrop-blur-xs flex items-center justify-center">
        {spinner}
      </div>
    );
  }

  return spinner;
}

export default LoadingSpinner;