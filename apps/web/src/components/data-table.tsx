"use client";

import { ArrowDown, ArrowUp, ChevronsUpDown } from "lucide-react";
import {
  rowSortingFeature,
  tableFeatures,
  useTable,
} from "@tanstack/react-table";

import type {
  ColumnDef,
  OnChangeFn,
  RowData,
  SortingState,
} from "@tanstack/react-table";

import { Button } from "./ui/button";
import { Skeleton } from "./ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "./ui/table";

export const dataTableFeatures = tableFeatures({ rowSortingFeature });
export type DataTableFeatures = typeof dataTableFeatures;
export type DataTableColumn<TData extends RowData> = ColumnDef<
  DataTableFeatures,
  TData
>;

interface DataTableProps<TData extends RowData> {
  columns: DataTableColumn<TData>[];
  data: TData[];
  emptyMessage: string;
  errorMessage?: string;
  getRowId: (row: TData, index: number) => string;
  loading?: boolean;
  loadingLabel?: string;
  onSortingChange: OnChangeFn<SortingState>;
  sorting: SortingState;
}

export function DataTable<TData extends RowData>({
  columns,
  data,
  emptyMessage,
  errorMessage,
  getRowId,
  loading = false,
  loadingLabel = "Loading data",
  onSortingChange,
  sorting,
}: DataTableProps<TData>) {
  const table = useTable({
    features: dataTableFeatures,
    columns,
    data,
    getRowId,
    manualSorting: true,
    state: { sorting },
    onSortingChange,
  });

  return (
    <div
      aria-busy={loading}
      aria-label={loading ? loadingLabel : undefined}
      className="overflow-hidden rounded-lg border border-border bg-card"
    >
      <Table>
        <TableHeader>
          {table.getHeaderGroups().map((headerGroup) => (
            <TableRow key={headerGroup.id}>
              {headerGroup.headers.map((header) => {
                const canSort = header.column.getCanSort();
                const sorted = header.column.getIsSorted();

                return (
                  <TableHead
                    key={header.id}
                    scope="col"
                    className="px-4 text-start"
                  >
                    {header.isPlaceholder ? null : canSort ? (
                      <Button
                        className="-ms-3"
                        size="sm"
                        type="button"
                        variant="ghost"
                        onClick={header.column.getToggleSortingHandler()}
                      >
                        <table.FlexRender header={header} />
                        {sorted === "asc" ? (
                          <ArrowUp aria-hidden="true" data-icon="inline-end" />
                        ) : sorted === "desc" ? (
                          <ArrowDown
                            aria-hidden="true"
                            data-icon="inline-end"
                          />
                        ) : (
                          <ChevronsUpDown
                            aria-hidden="true"
                            data-icon="inline-end"
                          />
                        )}
                      </Button>
                    ) : (
                      <table.FlexRender header={header} />
                    )}
                  </TableHead>
                );
              })}
            </TableRow>
          ))}
        </TableHeader>
        <TableBody>
          {loading ? (
            <LoadingRows columns={columns.length} />
          ) : errorMessage ? (
            <MessageRow columns={columns.length} message={errorMessage} />
          ) : table.getRowModel().rows.length ? (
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
            <MessageRow columns={columns.length} message={emptyMessage} />
          )}
        </TableBody>
      </Table>
    </div>
  );
}

function LoadingRows({ columns }: { columns: number }) {
  return Array.from({ length: 8 }, (_, row) => (
    <TableRow key={row}>
      {Array.from({ length: columns }, (__, column) => (
        <TableCell key={column} className="px-4 py-4">
          <Skeleton className="h-5 w-3/4" />
        </TableCell>
      ))}
    </TableRow>
  ));
}

function MessageRow({
  columns,
  message,
}: {
  columns: number;
  message: string;
}) {
  return (
    <TableRow>
      <TableCell
        colSpan={columns}
        className="h-32 text-center text-muted-foreground"
      >
        <EmptyMessage message={message} />
      </TableCell>
    </TableRow>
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
              {Array.from({ length: columns }, (__, column) => (
                <TableCell key={column} className="px-4 py-4">
                  <Skeleton className="h-5 w-3/4" />
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
