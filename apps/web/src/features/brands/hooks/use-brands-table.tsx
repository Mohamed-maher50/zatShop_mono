"use client";

import { useMemo } from "react";

import type { DataTableColumn } from "@/components";
import { useAccessToken } from "@/features/auth";
import type { DashboardTableQuery } from "@/features/dashboard";
import { apiQuery } from "@/lib";
import type { components } from "@/lib";

type ApiBrand = components["schemas"]["Brand"];

const emptyBrands: ApiBrand[] = [];

interface BrandsTableLabels {
  createdAt: string;
  name: string;
  slug: string;
}

export function useBrandsTable({
  labels,
  locale,
  query,
}: {
  labels: BrandsTableLabels;
  locale: string;
  query: DashboardTableQuery;
}) {
  const { accessToken, loading: authenticationLoading } = useAccessToken();
  const brandsQuery = apiQuery.useQuery(
    "get",
    "/brands",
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
  const columns = useMemo<DataTableColumn<ApiBrand>[]>(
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
    ],
    [dateFormatter, labels.createdAt, labels.name, labels.slug],
  );

  return {
    columns,
    error: brandsQuery.error,
    fetching: brandsQuery.isFetching,
    loading: authenticationLoading || brandsQuery.isPending,
    pageCount: brandsQuery.data?.paginationResult?.numberOfPages ?? 0,
    rowCount: brandsQuery.data?.results ?? 0,
    rows: brandsQuery.data?.data ?? emptyBrands,
  };
}
