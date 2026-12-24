import { useState, useMemo } from 'react';

export function usePagination(items = [], pageSize = 10) {
  const [page, setPage] = useState(1);

  const totalPages = Math.max(1, Math.ceil(items.length / pageSize));
  const currentPage = Math.min(page, totalPages);

  const paginatedItems = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return items.slice(start, start + pageSize);
  }, [items, currentPage, pageSize]);

  return {
    currentPage,
    totalPages,
    totalItems: items.length,
    paginatedItems,
    setPage,
    resetPage: () => setPage(1),
  };
}

export default usePagination;