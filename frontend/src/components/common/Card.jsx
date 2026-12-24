import React from 'react';
import { cn } from '../../utils/cn.js';

export function Card({ children, className, padding = 'md', interactive = false, ...props }) {
  const paddingClasses = {
    none: 'p-0',
    sm: 'p-4',
    md: 'p-6',
    lg: 'p-8',
  };

  return (
    <div
      className={cn(
        'bg-white rounded-2xl border border-[#E5E9F2] shadow-[0_2px_10px_rgba(15,23,42,0.03)]',
        interactive &&
          'transition-all duration-150 hover:border-[#C7D2FE] hover:shadow-[0_8px_24px_rgba(79,70,229,0.08)] cursor-pointer',
        paddingClasses[padding] || paddingClasses.md,
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardHeader({ children, className }) {
  return (
    <div className={cn('flex items-start justify-between gap-4 mb-4', className)}>
      {children}
    </div>
  );
}

export function CardTitle({ children, className }) {
  return (
    <h3 className={cn('font-[Manrope] text-base font-bold text-[#0F172A]', className)}>
      {children}
    </h3>
  );
}

export function CardDescription({ children, className }) {
  return (
    <p className={cn('text-sm text-[#64748B] mt-0.5 leading-relaxed', className)}>
      {children}
    </p>
  );
}

export function CardFooter({ children, className }) {
  return (
    <div
      className={cn(
        'flex items-center justify-between gap-3 pt-4 mt-4 border-t border-[#E5E9F2]',
        className
      )}
    >
      {children}
    </div>
  );
}

export default Card;