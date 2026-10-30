"use client";

import { useMemo } from "react";

import type { DataTableColumn } from "@/components";
import { useAccessToken } from "@/features/auth";
import type { DashboardTableQuery } from "@/features/dashboard";
import { apiQuery } from "@/lib";
import type { components } from "@/lib";

type ApiGovernment = components["schemas"]["Governorate"];
const emptyGovernments: ApiGovernment[] = [];
interface GovernmentsTableLabels {
  code: string;
  name: string;
  shippingPrice: string;
}

export function useGovernmentsTable({
  labels,
  locale,
  query,
}: {
  labels: GovernmentsTableLabels;
  locale: string;
  query: DashboardTableQuery;
}) {
  const { accessToken, loading: authenticationLoading } = useAccessToken();
  const governmentsQuery = apiQuery.useQuery(
    "get",
    "/governments",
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
  const currencyFormatter = useMemo(
    () => new Intl.NumberFormat(locale, { currency: "EGP", style: "currency" }),
    [locale],
  );
  const columns = useMemo<DataTableColumn<ApiGovernment>[]>(
    () => [
      { accessorKey: "name", enableSorting: true, header: labels.name },
      {
        accessorKey: "code",
        enableSorting: true,
        header: labels.code,
        cell: ({ row }) => row.original.code ?? "-",
      },
      {
        accessorKey: "shappingPrice",
        enableSorting: true,
        header: labels.shippingPrice,
        cell: ({ row }) =>
          currencyFormatter.format(row.original.shappingPrice ?? 0),
      },
    ],
    [currencyFormatter, labels.code, labels.name, labels.shippingPrice],
  );
  return {
    columns,
    error: governmentsQuery.error,
    fetching: governmentsQuery.isFetching,
    loading: authenticationLoading || governmentsQuery.isPending,
    pageCount: governmentsQuery.data?.paginationResult?.numberOfPages ?? 0,
    rowCount: governmentsQuery.data?.results ?? 0,
    rows: governmentsQuery.data?.data ?? emptyGovernments,
  };
}
