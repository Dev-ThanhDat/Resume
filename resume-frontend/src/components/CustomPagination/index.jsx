'use client';

import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from '@/components/ui/pagination';
import { memo, useCallback, useMemo } from 'react';

const CustomPagination = ({ totalPages, currentPage, onPageChange }) => {
  const delta = 1;

  const pages = useMemo(() => {
    const list = [];
    if (totalPages > 0) {
      list.push(1);
      if (currentPage - delta > 2) list.push('start-ellipsis');

      for (let i = Math.max(2, currentPage - delta); i <= Math.min(totalPages - 1, currentPage + delta); i++) {
        list.push(i);
      }

      if (currentPage + delta < totalPages - 1) list.push('end-ellipsis');
      if (totalPages > 1) list.push(totalPages);
    }
    return list;
  }, [totalPages, currentPage]);

  const handlePageChange = useCallback(
    (page) => {
      if (page === currentPage) return;
      onPageChange(page);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [currentPage, onPageChange],
  );

  if (totalPages <= 1) return null;

  return (
    <Pagination>
      <PaginationContent>
        <PaginationItem>
          <PaginationPrevious
            className={currentPage === 1 ? 'pointer-events-none opacity-50' : ''}
            onClick={(e) => {
              e.preventDefault();
              if (currentPage > 1) handlePageChange(currentPage - 1);
            }}
          />
        </PaginationItem>

        {pages.map((page, idx) =>
          page === 'start-ellipsis' || page === 'end-ellipsis' ? (
            <PaginationEllipsis key={`${page}-${idx}`} />
          ) : (
            <PaginationItem key={page}>
              <PaginationLink
                isActive={page === currentPage}
                onClick={(e) => {
                  e.preventDefault();
                  handlePageChange(page);
                }}
              >
                {page}
              </PaginationLink>
            </PaginationItem>
          ),
        )}

        <PaginationItem>
          <PaginationNext
            className={currentPage === totalPages ? 'pointer-events-none opacity-50' : ''}
            onClick={(e) => {
              e.preventDefault();
              if (currentPage < totalPages) handlePageChange(currentPage + 1);
            }}
          />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  );
};

export default memo(CustomPagination);
