import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '../../utils/cn.js';

export function Pagination({
  currentPage = 1,
  totalPages = 1,
  totalItems,
  pageSize = 10,
  onPageChange,
  className,
}) {
  if (totalPages <= 1 && !totalItems) return null;

  const startItem = totalItems ? (currentPage - 1) * pageSize + 1 : 0;
  const endItem = totalItems ? Math.min(currentPage * pageSize, totalItems) : 0;

  const getPageNumbers = () => {
    const pages = [];
    const maxVisible = 5;
    let start = Math.max(1, currentPage - 2);
    let end = Math.min(totalPages, start + maxVisible - 1);

    if (end - start < maxVisible - 1) {
      start = Math.max(1, end - maxVisible + 1);
    }

    for (let i = start; i <= end; i += 1) {
      pages.push(i);
    }
    return pages;
  };

  return (
    <div
      className={cn(
        'flex flex-col sm:flex-row items-center justify-between gap-3 pt-4',
        className
      )}
    >
      {typeof totalItems === 'number' ? (
        <p className="text-xs text-[#687871]">
          Showing <span className="font-semibold text-[#153B35]">{startItem}</span>–
          <span className="font-semibold text-[#153B35]">{endItem}</span> of{' '}
          <span className="font-semibold text-[#153B35]">{totalItems}</span> results
        </p>
      ) : (
        <span />
      )}

      {totalPages > 1 && (
        <nav className="inline-flex items-center gap-1" aria-label="Pagination">
          <button
            type="button"
            onClick={() => onPageChange?.(currentPage - 1)}
            disabled={currentPage <= 1}
            aria-label="Previous page"
            className="w-8 h-8 rounded-lg inline-flex items-center justify-center border border-[#E1E9E4] bg-white text-[#687871] hover:bg-[#EAF0EC] hover:text-[#153B35] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" aria-hidden="true" />
          </button>

          {getPageNumbers().map((page) => {
            const isActive = page === currentPage;
            return (
              <button
                key={page}
                type="button"
                onClick={() => onPageChange?.(page)}
                aria-current={isActive ? 'page' : undefined}
                className={cn(
                  'min-w-8 h-8 px-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer border',
                  isActive
                    ? 'bg-[#153B35] text-white border-[#153B35]'
                    : 'bg-white text-[#687871] border-[#E1E9E4] hover:bg-[#EAF0EC] hover:text-[#153B35]'
                )}
              >
                {page}
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => onPageChange?.(currentPage + 1)}
            disabled={currentPage >= totalPages}
            aria-label="Next page"
            className="w-8 h-8 rounded-lg inline-flex items-center justify-center border border-[#E1E9E4] bg-white text-[#687871] hover:bg-[#EAF0EC] hover:text-[#153B35] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </nav>
      )}
    </div>
  );
}

export default Pagination;