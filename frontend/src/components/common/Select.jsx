import React, { forwardRef, useId } from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '../../utils/cn.js';

export const Select = forwardRef(function Select(
  {
    label,
    hint,
    error,
    options = [],
    placeholder,
    className,
    wrapperClassName,
    id,
    children,
    ...props
  },
  ref
) {
  const generatedId = useId();
  const selectId = id || generatedId;

  return (
    <div className={cn('w-full', wrapperClassName)}>
      {label && (
        <label
          htmlFor={selectId}
          className="block text-xs font-semibold text-[#0F172A] mb-1.5"
        >
          {label}
        </label>
      )}

      <div className="relative">
        <select
          ref={ref}
          id={selectId}
          aria-invalid={Boolean(error) || undefined}
          className={cn(
            'w-full h-10 appearance-none rounded-xl bg-white border pl-3.5 pr-9 text-sm text-[#0F172A]',
            'transition-colors duration-150 cursor-pointer',
            'focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/25 focus:border-[#4F46E5]',
            'disabled:bg-[#F8FAFC] disabled:text-[#64748B] disabled:cursor-not-allowed',
            error ? 'border-[#DC2626]' : 'border-[#E5E9F2] hover:border-[#CBD5E1]',
            className
          )}
          {...props}
        >
          {placeholder && <option value="">{placeholder}</option>}
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
          {children}
        </select>

        <ChevronDown
          className="w-4 h-4 text-[#94A3B8] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
          aria-hidden="true"
        />
      </div>

      {error ? (
        <p className="mt-1 text-xs text-[#DC2626]">{error}</p>
      ) : hint ? (
        <p className="mt-1 text-xs text-[#94A3B8]">{hint}</p>
      ) : null}
    </div>
  );
});

export default Select;