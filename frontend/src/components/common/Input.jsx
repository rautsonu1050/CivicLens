import React, { forwardRef, useId } from 'react';
import { cn } from '../../utils/cn.js';

export const Input = forwardRef(function Input(
  {
    label,
    hint,
    error,
    leftIcon: LeftIcon,
    rightElement,
    className,
    wrapperClassName,
    id,
    ...props
  },
  ref
) {
  const generatedId = useId();
  const inputId = id || generatedId;

  return (
    <div className={cn('w-full', wrapperClassName)}>
      {label && (
        <label
          htmlFor={inputId}
          className="block text-xs font-semibold text-[#0F172A] mb-1.5"
        >
          {label}
        </label>
      )}

      <div className="relative">
        {LeftIcon && (
          <LeftIcon
            className="w-4 h-4 text-[#94A3B8] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
        )}

        <input
          ref={ref}
          id={inputId}
          aria-invalid={Boolean(error) || undefined}
          className={cn(
            'w-full h-10 rounded-xl bg-white border text-sm text-[#0F172A] placeholder:text-[#94A3B8]',
            'transition-colors duration-150',
            'focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/25 focus:border-[#4F46E5]',
            'disabled:bg-[#F8FAFC] disabled:text-[#64748B] disabled:cursor-not-allowed',
            LeftIcon ? 'pl-10' : 'pl-3.5',
            rightElement ? 'pr-10' : 'pr-3.5',
            error ? 'border-[#DC2626]' : 'border-[#E5E9F2] hover:border-[#CBD5E1]',
            className
          )}
          {...props}
        />

        {rightElement && (
          <div className="absolute right-3 top-1/2 -translate-y-1/2">
            {rightElement}
          </div>
        )}
      </div>

      {error ? (
        <p className="mt-1 text-xs text-[#DC2626]">{error}</p>
      ) : hint ? (
        <p className="mt-1 text-xs text-[#94A3B8]">{hint}</p>
      ) : null}
    </div>
  );
});

export default Input;