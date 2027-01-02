import type { ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/primitives";
import { cn } from "@/lib/utils";

export type TableColumn<T> = {
  id: string;
  header: ReactNode;
  cell: (row: T) => ReactNode;
  className?: string;
  headerClassName?: string;
};

export function DataTable<T>({
  columns,
  rows,
  getRowKey,
  caption,
  emptyState,
  className,
}: {
  columns: TableColumn<T>[];
  rows: T[];
  getRowKey: (row: T) => string;
  caption: string;
  emptyState?: ReactNode;
  className?: string;
}) {
  if (rows.length === 0 && emptyState) return <>{emptyState}</>;
  return (
    <div className={cn("ui-table-wrap", className)}>
      <table className="ui-table">
        <caption>{caption}</caption>
        <thead>
          <tr>
            {columns.map((column) => (
              <th
                className={column.headerClassName}
                key={column.id}
                scope="col"
              >
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr>
              <td
                className="ui-table-empty"
                colSpan={Math.max(columns.length, 1)}
              >
                No records to show.
              </td>
            </tr>
          ) : (
            rows.map((row) => (
              <tr key={getRowKey(row)}>
                {columns.map((column) => (
                  <td className={column.className} key={column.id}>
                    {column.cell(row)}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

export function Pagination({
  currentPage,
  totalPages,
  onPageChange,
  label = "Pagination",
}: {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  label?: string;
}) {
  const pages = Math.max(1, Math.floor(totalPages));
  const current = Math.min(pages, Math.max(1, Math.floor(currentPage)));
  const numbers = Array.from({ length: pages }, (_, index) => index + 1).filter(
    (page) =>
      pages <= 5 ||
      Math.abs(page - current) <= 1 ||
      page === 1 ||
      page === pages,
  );
  return (
    <nav aria-label={label} className="ui-pagination">
      <Button
        aria-label="Previous page"
        disabled={current === 1}
        onClick={() => onPageChange(current - 1)}
        size="sm"
        variant="outline"
      >
        <ChevronLeft size={15} />
        Previous
      </Button>
      <div className="ui-pagination-pages">
        {numbers.map((page, index) => (
          <span className="ui-pagination-slot" key={page}>
            {index > 0 && page - numbers[index - 1] > 1 && (
              <span aria-hidden="true">…</span>
            )}
            <Button
              aria-current={current === page ? "page" : undefined}
              aria-label={`Page ${page}`}
              onClick={() => onPageChange(page)}
              size="sm"
              variant={current === page ? "secondary" : "ghost"}
            >
              {page}
            </Button>
          </span>
        ))}
      </div>
      <Button
        aria-label="Next page"
        disabled={current === pages}
        onClick={() => onPageChange(current + 1)}
        size="sm"
        variant="outline"
      >
        Next
        <ChevronRight size={15} />
      </Button>
    </nav>
  );
}
