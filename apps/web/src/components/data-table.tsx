"use client";

import {
  rowPaginationFeature,
  tableFeatures,
  useTable,
  type ColumnDef,
  type OnChangeFn,
  type PaginationState,
  type RowData,
} from "@tanstack/react-table";
import { ChevronLeft, ChevronRight } from "lucide-react";
import ReactPaginate from "react-paginate";
import { Skeleton } from "./ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "./ui/table";

export const dataTableFeatures = tableFeatures({ rowPaginationFeature });
export type DataTableFeatures = typeof dataTableFeatures;
export type DataTableColumn<TData extends RowData> = ColumnDef<
  DataTableFeatures,
  TData
>;

type DataTableProps<TData extends RowData> = {
  columns: DataTableColumn<TData>[];
  data: TData[];
  emptyMessage: string;
  getRowId: (row: TData, index: number) => string;
  pagination: PaginationState;
  pageCount: number;
  rowCount: number;
  onPaginationChange: OnChangeFn<PaginationState>;
  paginationSummary: string;
  previousLabel: string;
  nextLabel: string;
  pageLabelTemplate: string;
  jumpForwardLabel: string;
  jumpBackwardLabel: string;
};

export function DataTable<TData extends RowData>({
  columns,
  data,
  emptyMessage,
  getRowId,
  pagination,
  pageCount,
  rowCount,
  onPaginationChange,
  paginationSummary,
  previousLabel,
  nextLabel,
  pageLabelTemplate,
  jumpForwardLabel,
  jumpBackwardLabel,
}: DataTableProps<TData>) {
  const table = useTable({
    features: dataTableFeatures,
    columns,
    data,
    getRowId,
    manualPagination: true,
    pageCount,
    rowCount,
    autoResetPageIndex: false,
    state: { pagination },
    onPaginationChange,
  });

  return (
    <div className="overflow-hidden rounded-lg border border-border bg-card">
      <Table>
        <TableHeader>
          {table.getHeaderGroups().map((headerGroup) => (
            <TableRow key={headerGroup.id}>
              {headerGroup.headers.map((header) => (
                <TableHead
                  key={header.id}
                  scope="col"
                  className="px-4 text-start"
                >
                  {header.isPlaceholder ? null : (
                    <table.FlexRender header={header} />
                  )}
                </TableHead>
              ))}
            </TableRow>
          ))}
        </TableHeader>
        <TableBody>
          {table.getRowModel().rows.length ? (
            table.getRowModel().rows.map((row) => (
              <TableRow key={row.id}>
                {row.getAllCells().map((cell) => (
                  <TableCell key={cell.id} className="px-4 py-3">
                    <table.FlexRender cell={cell} />
                  </TableCell>
                ))}
              </TableRow>
            ))
          ) : (
            <TableRow>
              <TableCell
                colSpan={columns.length}
                className="h-32 text-center text-muted-foreground"
              >
                <EmptyMessage message={emptyMessage} />
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
      {pageCount > 1 && (
        <nav
          aria-label={paginationSummary}
          className="flex items-center justify-between gap-3 border-t border-border px-4 py-3 text-sm"
        >
          <span className="text-muted-foreground">{paginationSummary}</span>
          <ReactPaginate
            pageCount={pageCount}
            forcePage={pagination.pageIndex}
            onPageChange={({ selected }) => table.setPageIndex(selected)}
            disableInitialCallback
            pageRangeDisplayed={3}
            marginPagesDisplayed={1}
            previousLabel={
              <ChevronLeft
                aria-hidden="true"
                className="size-4 rtl:rotate-180"
              />
            }
            nextLabel={
              <ChevronRight
                aria-hidden="true"
                className="size-4 rtl:rotate-180"
              />
            }
            previousAriaLabel={previousLabel}
            nextAriaLabel={nextLabel}
            breakLabel="…"
            breakAriaLabels={{
              forward: jumpForwardLabel,
              backward: jumpBackwardLabel,
            }}
            ariaLabelBuilder={(page) =>
              pageLabelTemplate.replace("{page}", String(page))
            }
            containerClassName="flex list-none items-center gap-1"
            pageLinkClassName="flex size-8 items-center justify-center rounded-md text-sm font-medium text-muted-foreground outline-none transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:ring-2 focus-visible:ring-ring"
            activeLinkClassName="bg-primary text-primary-foreground hover:bg-primary/90 hover:text-primary-foreground"
            previousLinkClassName="flex size-8 items-center justify-center rounded-md text-muted-foreground outline-none transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:ring-2 focus-visible:ring-ring"
            nextLinkClassName="flex size-8 items-center justify-center rounded-md text-muted-foreground outline-none transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:ring-2 focus-visible:ring-ring"
            breakLinkClassName="flex size-8 items-center justify-center text-muted-foreground"
            disabledLinkClassName="pointer-events-none opacity-50"
          />
        </nav>
      )}
    </div>
  );
}

export function EmptyMessage({ message }: { message: string }) {
  return (
    <p
      role="status"
      className="px-4 py-6 text-center text-sm text-muted-foreground"
    >
      {message}
    </p>
  );
}

export function DataTableSkeleton({
  columns = 2,
  rows = 8,
  loadingLabel = "Loading data",
}: {
  columns?: number;
  rows?: number;
  loadingLabel?: string;
}) {
  return (
    <div
      role="status"
      aria-label={loadingLabel}
      className="overflow-hidden rounded-lg border border-border bg-card"
    >
      <Table>
        <TableHeader>
          <TableRow>
            {Array.from({ length: columns }, (_, index) => (
              <TableHead key={index} className="px-4">
                <Skeleton className="h-4 w-20" />
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {Array.from({ length: rows }, (_, row) => (
            <TableRow key={row}>
              {Array.from({ length: columns }, (_, column) => (
                <TableCell key={column} className="px-4 py-4">
                  <Skeleton className="h-5 w-3/4" />
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <div className="border-t border-border px-4 py-4">
        <Skeleton className="h-5 w-32" />
      </div>
    </div>
  );
}
