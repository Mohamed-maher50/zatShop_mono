"use client";

import { useCallback, useMemo } from "react";
import { functionalUpdate, type PaginationState } from "@tanstack/react-table";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { DataTable, type DataTableColumn } from "@/components";
import type { components } from "@/lib/api.lib";
import { getCategoryImageUrl } from "@/lib/tanstask.lib";

type ApiCategory = components["schemas"]["Category"];

type DashboardCategoriesDataTableProps = {
  categories: ApiCategory[];
  categoryNames: Record<string, string>;
  emptyMessage: string;
  nameLabel: string;
  slugLabel: string;
  page: number;
  pageCount: number;
  total: number;
  paginationLabel: string;
  previousLabel: string;
  nextLabel: string;
  pageLabelTemplate: string;
  jumpForwardLabel: string;
  jumpBackwardLabel: string;
};

export function DashboardCategoriesDataTable({
  categories,
  categoryNames,
  emptyMessage,
  nameLabel,
  slugLabel,
  page,
  pageCount,
  total,
  paginationLabel,
  previousLabel,
  nextLabel,
  pageLabelTemplate,
  jumpForwardLabel,
  jumpBackwardLabel,
}: DashboardCategoriesDataTableProps) {
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();
  const pagination = useMemo<PaginationState>(
    () => ({ pageIndex: page - 1, pageSize: 10 }),
    [page],
  );
  const columns = useMemo<DataTableColumn<ApiCategory>[]>(
    () => [
      {
        accessorKey: "name",
        header: nameLabel,
        cell: ({ row }) => {
          const category = row.original;
          return (
            <div className="flex min-w-0 items-center gap-3">
              <div
                aria-hidden="true"
                className="size-10 shrink-0 rounded-md bg-muted bg-cover bg-center"
                style={{
                  backgroundImage: `url(${getCategoryImageUrl(category.image)})`,
                }}
              />
              <span className="truncate font-medium text-foreground">
                {categoryNames[category.slug ?? ""] ?? category.name}
              </span>
            </div>
          );
        },
      },
      {
        accessorKey: "slug",
        header: slugLabel,
        cell: ({ row }) =>
          row.original.slug && (
            <code className="rounded bg-muted px-2 py-1 text-xs text-muted-foreground">
              {row.original.slug}
            </code>
          ),
      },
    ],
    [categoryNames, nameLabel, slugLabel],
  );
  const onPaginationChange = useCallback(
    (
      updater:
        PaginationState | ((current: PaginationState) => PaginationState),
    ) => {
      const next = functionalUpdate(updater, pagination);
      const nextPage = Math.min(
        Math.max(next.pageIndex + 1, 1),
        Math.max(pageCount, 1),
      );
      const nextSearchParams = new URLSearchParams(searchParams.toString());

      if (nextPage === 1) {
        nextSearchParams.delete("page");
      } else {
        nextSearchParams.set("page", String(nextPage));
      }

      const query = nextSearchParams.toString();
      router.push(query ? `${pathname}?${query}` : pathname);
    },
    [pageCount, pagination, pathname, router, searchParams],
  );

  return (
    <DataTable
      columns={columns}
      data={categories}
      emptyMessage={emptyMessage}
      getRowId={(category, index) =>
        category._id ?? category.slug ?? `${category.name}-${index}`
      }
      pagination={pagination}
      pageCount={pageCount}
      rowCount={total}
      onPaginationChange={onPaginationChange}
      paginationSummary={paginationLabel}
      previousLabel={previousLabel}
      nextLabel={nextLabel}
      pageLabelTemplate={pageLabelTemplate}
      jumpForwardLabel={jumpForwardLabel}
      jumpBackwardLabel={jumpBackwardLabel}
    />
  );
}
