import React, { useState } from 'react';
import { cn } from '../../utils/cn.js';

const SIZE_CLASSES = {
  sm: 'w-8 h-8 text-xs',
  md: 'w-10 h-10 text-sm',
  lg: 'w-12 h-12 text-base',
  xl: 'w-16 h-16 text-lg',
};

function getInitials(name = '') {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('');
}

export function Avatar({ src, name = 'User', size = 'md', status, className }) {
  const [imgError, setImgError] = useState(false);
  const showImage = src && !imgError;

  return (
    <div className={cn('relative inline-flex shrink-0', className)}>
      {showImage ? (
        <img
          src={src}
          alt={name}
          onError={() => setImgError(true)}
          className={cn(
            'rounded-full object-cover border border-[#E5E9F2] bg-[#EEF2FF]',
            SIZE_CLASSES[size] || SIZE_CLASSES.md
          )}
        />
      ) : (
        <div
          aria-label={name}
          className={cn(
            'rounded-full flex items-center justify-center font-bold bg-[#E0E7FF] text-[#3730A3] border border-[#C7D2FE] select-none',
            SIZE_CLASSES[size] || SIZE_CLASSES.md
          )}
        >
          {getInitials(name) || 'CL'}
        </div>
      )}

      {status && (
        <span
          className={cn(
            'absolute bottom-0 right-0 block rounded-full ring-2 ring-white',
            size === 'sm' ? 'w-2 h-2' : 'w-2.5 h-2.5',
            status === 'online' ? 'bg-[#10B981]' : 'bg-[#94A3B8]'
          )}
          aria-label={status}
        />
      )}
    </div>
  );
}

export default Avatar;