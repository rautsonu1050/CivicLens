import React from 'react';
import { ArrowUpDown, ArrowUp, ArrowDown } from 'lucide-react';
import { cn } from '../../utils/cn.js';
import { EmptyState } from './EmptyState.jsx';
import { SkeletonTable } from './SkeletonLoader.jsx';

export function DataTable({
  columns = [],
  data = [],
  keyField = 'id',
  sortBy,
  sortDirection = 'asc',
  onSort,
  onRowClick,
  isLoading = false,
  emptyTitle = 'No records found',
  emptyDescription = 'Try adjusting your search or filter criteria.',
  className,
}) {
  if (isLoading) {
    return <SkeletonTable rows={5} columns={Math.max(columns.length, 4)} className={className} />;
  }

  if (!data.length) {
    return <EmptyState title={emptyTitle} description={emptyDescription} className={className} />;
  }

  const handleSort = (column) => {
    if (!column.sortable || !onSort) return;
    const nextDirection =
      sortBy === column.key && sortDirection === 'asc' ? 'desc' : 'asc';
    onSort(column.key, nextDirection);
  };

  return (
    <div
      className={cn(
        'bg-white rounded-2xl border border-[#E5E9F2] overflow-hidden shadow-[0_2px_10px_rgba(15,23,42,0.03)]',
        className
      )}
    >
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-[#F8FAFC] border-b border-[#E5E9F2]">
              {columns.map((column) => {
                const isSorted = sortBy === column.key;
                return (
                  <th
                    key={column.key}
                    scope="col"
                    className={cn(
                      'px-5 py-3.5 text-[11px] font-bold uppercase tracking-wider text-[#64748B] whitespace-nowrap',
                      column.align === 'right' && 'text-right',
                      column.align === 'center' && 'text-center',
                      column.headerClassName
                    )}
                  >
                    {column.sortable && onSort ? (
                      <button
                        type="button"
                        onClick={() => handleSort(column)}
                        className={cn(
                          'inline-flex items-center gap-1.5 hover:text-[#0F172A] transition-colors cursor-pointer uppercase',
                          column.align === 'right' && 'flex-row-reverse'
                        )}
                      >
                        <span>{column.label}</span>
                        {isSorted ? (
                          sortDirection === 'asc' ? (
                            <ArrowUp className="w-3.5 h-3.5 text-[#4F46E5]" aria-hidden="true" />
                          ) : (
                            <ArrowDown className="w-3.5 h-3.5 text-[#4F46E5]" aria-hidden="true" />
                          )
                        ) : (
                          <ArrowUpDown className="w-3.5 h-3.5 opacity-40" aria-hidden="true" />
                        )}
                      </button>
                    ) : (
                      column.label
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E5E9F2]">
            {data.map((row, rowIndex) => (
              <tr
                key={row[keyField] ?? rowIndex}
                onClick={onRowClick ? () => onRowClick(row) : undefined}
                className={cn(
                  'transition-colors duration-100',
                  onRowClick ? 'hover:bg-[#F4F6FB] cursor-pointer' : 'hover:bg-[#F8FAFC]'
                )}
              >
                {columns.map((column) => (
                  <td
                    key={column.key}
                    className={cn(
                      'px-5 py-3.5 text-sm text-[#334155] whitespace-nowrap',
                      column.align === 'right' && 'text-right',
                      column.align === 'center' && 'text-center',
                      column.cellClassName
                    )}
                  >
                    {column.render ? column.render(row) : row[column.key]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default DataTable;