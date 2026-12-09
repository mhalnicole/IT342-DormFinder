import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function Pagination({ page, totalPages, onPageChange }) {
  if (totalPages <= 1) {
    return null;
  }

  const isFirstPage = page === 0;
  const isLastPage = page >= totalPages - 1;

  let previousOpacity = 1;
  if (isFirstPage) {
    previousOpacity = 0.5;
  }

  let nextOpacity = 1;
  if (isLastPage) {
    nextOpacity = 0.5;
  }

  function goToPreviousPage() {
    if (!isFirstPage) {
      onPageChange(page - 1);
    }
  }

  function goToNextPage() {
    if (!isLastPage) {
      onPageChange(page + 1);
    }
  }

  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, marginTop: 22 }}>
      <button type="button" className="btn-secondary" onClick={goToPreviousPage} disabled={isFirstPage} style={{ display: 'inline-flex', alignItems: 'center', gap: 4, padding: '8px 14px', fontSize: 13, opacity: previousOpacity }}>
        <ChevronLeft size={15} /> Previous
      </button>
      <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--ink-soft)' }}>
        Page {page + 1} of {totalPages}
      </span>
      <button type="button" className="btn-secondary" onClick={goToNextPage} disabled={isLastPage} style={{ display: 'inline-flex', alignItems: 'center', gap: 4, padding: '8px 14px', fontSize: 13, opacity: nextOpacity }}>
        Next <ChevronRight size={15} />
      </button>
    </div>
  );
}
