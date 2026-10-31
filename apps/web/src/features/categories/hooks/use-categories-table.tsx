"use client";

import { useMemo } from "react";

import type { DataTableColumn } from "@/components";
import { useAccessToken } from "@/features/auth";
import type { DashboardTableQuery } from "@/features/dashboard";
import { apiQuery } from "@/lib";
import type { components } from "@/lib";
import { DashboardCategoryDialog } from "../components/dashboard-category-dialog";
import { DashboardCategoryDeleteDialog } from "../components/dashboard-category-delete-dialog";

type ApiCategory = components["schemas"]["Category"];
const emptyCategories: ApiCategory[] = [];

interface CategoriesTableLabels {
  actions: string;
  createdAt: string;
  name: string;
  slug: string;
}

export function useCategoriesTable({
  labels,
  locale,
  query,
}: {
  labels: CategoriesTableLabels;
  locale: string;
  query: DashboardTableQuery;
}) {
  const { accessToken, loading: authenticationLoading } = useAccessToken();
  const categoriesQuery = apiQuery.useQuery(
    "get",
    "/categories",
    {
      headers: accessToken
        ? { Authorization: `Bearer ${accessToken}` }
        : undefined,
      params: {
        query: {
          keyword: query.keyword,
          limit: query.limit,
          page: query.page,
          sort: query.sort,
        },
      },
    },
    { enabled: !authenticationLoading },
  );
  const dateFormatter = useMemo(
    () => new Intl.DateTimeFormat(locale, { dateStyle: "medium" }),
    [locale],
  );
  const columns = useMemo<DataTableColumn<ApiCategory>[]>(
    () => [
      { accessorKey: "name", enableSorting: true, header: labels.name },
      { accessorKey: "slug", enableSorting: true, header: labels.slug },
      {
        accessorKey: "createdAt",
        enableSorting: true,
        header: labels.createdAt,
        cell: ({ row }) =>
          row.original.createdAt
            ? dateFormatter.format(new Date(row.original.createdAt))
            : "-",
      },
      {
        id: "actions",
        header: labels.actions,
        cell: ({ row }) => (
          <div className="flex items-center gap-1">
            <DashboardCategoryDialog category={row.original} />
            <DashboardCategoryDeleteDialog category={row.original} />
          </div>
        ),
      },
    ],
    [dateFormatter, labels.actions, labels.createdAt, labels.name, labels.slug],
  );

  return {
    columns,
    error: categoriesQuery.error,
    fetching: categoriesQuery.isFetching,
    loading: authenticationLoading || categoriesQuery.isPending,
    pageCount: categoriesQuery.data?.paginationResult?.numberOfPages ?? 0,
    rowCount: categoriesQuery.data?.results ?? 0,
    rows: categoriesQuery.data?.data ?? emptyCategories,
  };
}
