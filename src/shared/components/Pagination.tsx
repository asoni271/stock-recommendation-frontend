import { ChevronLeft, ChevronRight } from 'lucide-react';

interface PaginationProps {
  page: number;
  totalPages: number;
  totalElements: number;
  size: number;
  first: boolean;
  last: boolean;
  onPageChange: (nextPage: number) => void;
}

export function Pagination({
  page,
  totalPages,
  totalElements,
  size,
  first,
  last,
  onPageChange,
}: PaginationProps) {
  if (totalElements === 0) {
    return null;
  }

  const start = page * size + 1;
  const end = Math.min((page + 1) * size, totalElements);

  return (
    <div className="pagination" role="navigation" aria-label="Pagination">
      <span className="pagination__summary">
        Showing <strong>{start}</strong>–<strong>{end}</strong> of{' '}
        <strong>{totalElements}</strong>
      </span>
      <div className="pagination__controls">
        <button
          type="button"
          className="btn btn--ghost btn--sm"
          disabled={first}
          onClick={() => onPageChange(page - 1)}
        >
          <ChevronLeft size={15} aria-hidden="true" />
          Previous
        </button>
        <span className="pagination__page">
          Page {page + 1} of {Math.max(totalPages, 1)}
        </span>
        <button
          type="button"
          className="btn btn--ghost btn--sm"
          disabled={last}
          onClick={() => onPageChange(page + 1)}
        >
          Next
          <ChevronRight size={15} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
