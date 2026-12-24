import React from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '../../utils/cn.js';

export function FilterDropdown({
  label,
  value,
  onChange,
  options = [],
  placeholder = 'All',
  includeAllOption = true,
  className,
  disabled = false,
}) {
  return (
    <div className={cn('relative inline-flex items-center min-w-[160px]', className)}>
      {label && (
        <label className="sr-only" htmlFor={`filter-${label}`}>
          {label}
        </label>
      )}
      <select
        id={label ? `filter-${label}` : undefined}
        value={value}
        onChange={(e) => onChange?.(e.target.value)}
        disabled={disabled}
        className={cn(
          'w-full h-10 appearance-none rounded-xl bg-white border border-[#E5E9F2] pl-3.5 pr-9 text-sm font-medium text-[#0F172A]',
          'transition-colors duration-150 cursor-pointer',
          'hover:border-[#CBD5E1] focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/25 focus:border-[#4F46E5]',
          'disabled:opacity-60 disabled:cursor-not-allowed'
        )}
      >
        {includeAllOption && <option value="all">{placeholder}</option>}
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      <ChevronDown
        className="w-4 h-4 text-[#94A3B8] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
        aria-hidden="true"
      />
    </div>
  );
}

export default FilterDropdown;