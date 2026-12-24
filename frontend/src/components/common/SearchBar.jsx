import React from 'react';
import { Search, X } from 'lucide-react';
import { cn } from '../../utils/cn.js';

export function SearchBar({
  value = '',
  onChange,
  onClear,
  placeholder = 'Search...',
  label = 'Search',
  className,
  inputClassName,
  disabled = false,
}) {
  const handleClear = () => {
    if (onClear) {
      onClear();
    } else if (onChange) {
      onChange({ target: { value: '' } });
    }
  };

  return (
    <div className={cn('relative w-full', className)}>
      <Search
        className="w-4 h-4 text-[#94A3B8] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
        aria-hidden="true"
      />
      <input
        type="search"
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        aria-label={label}
        disabled={disabled}
        className={cn(
          'w-full h-10 pl-10 pr-9 rounded-xl bg-white border border-[#E5E9F2] text-sm text-[#0F172A] placeholder:text-[#94A3B8]',
          'transition-colors duration-150',
          'hover:border-[#CBD5E1] focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/25 focus:border-[#4F46E5]',
          'disabled:opacity-60 disabled:cursor-not-allowed',
          '[&::-webkit-search-cancel-button]:hidden',
          inputClassName
        )}
      />
      {value && !disabled && (
        <button
          type="button"
          onClick={handleClear}
          aria-label="Clear search"
          className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-lg text-[#94A3B8] hover:text-[#0F172A] hover:bg-[#F1F5F9] transition-colors cursor-pointer"
        >
          <X className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}

export default SearchBar;