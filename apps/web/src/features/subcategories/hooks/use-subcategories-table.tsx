"use client";

import { useMemo } from "react";

import type { DataTableColumn } from "@/components";
import { useAccessToken } from "@/features/auth";
import type { DashboardTableQuery } from "@/features/dashboard";
import { apiQuery } from "@/lib";
import type { components } from "@/lib";
import { DashboardSubcategoryDialog } from "../components/dashboard-subcategory-dialog";
import { DashboardSubcategoryDeleteDialog } from "../components/dashboard-subcategory-delete-dialog";

type ApiSubcategory = components["schemas"]["SubCategory"];

const emptySubcategories: ApiSubcategory[] = [];

interface SubcategoriesTableLabels {
  actions: string;
  category: string;
  createdAt: string;
  name: string;
  slug: string;
}

export function useSubcategoriesTable({
  labels,
  locale,
  query,
}: {
  labels: SubcategoriesTableLabels;
  locale: string;
  query: DashboardTableQuery;
}) {
  const { accessToken, loading: authenticationLoading } = useAccessToken();
  const subcategoriesQuery = apiQuery.useQuery(
    "get",
    "/subcategories",
    {
      headers: accessToken
        ? { Authorization: `Bearer ${accessToken}` }
        : undefined,
      params: {
        query: {
          category: query.category,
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
  const columns = useMemo<DataTableColumn<ApiSubcategory>[]>(
    () => [
      { accessorKey: "name", enableSorting: true, header: labels.name },
      { accessorKey: "slug", enableSorting: true, header: labels.slug },
      {
        id: "category",
        enableSorting: false,
        header: labels.category,
        cell: ({ row }) =>
          typeof row.original.category === "string"
            ? row.original.category
            : row.original.category.name,
      },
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
            <DashboardSubcategoryDialog subcategory={row.original} />
            <DashboardSubcategoryDeleteDialog subcategory={row.original} />
          </div>
        ),
      },
    ],
    [
      dateFormatter,
      labels.actions,
      labels.category,
      labels.createdAt,
      labels.name,
      labels.slug,
    ],
  );

  return {
    columns,
    error: subcategoriesQuery.error,
    fetching: subcategoriesQuery.isFetching,
    loading: authenticationLoading || subcategoriesQuery.isPending,
    pageCount: subcategoriesQuery.data?.paginationResult?.numberOfPages ?? 0,
    rowCount: subcategoriesQuery.data?.results ?? 0,
    rows: subcategoriesQuery.data?.data ?? emptySubcategories,
  };
}
