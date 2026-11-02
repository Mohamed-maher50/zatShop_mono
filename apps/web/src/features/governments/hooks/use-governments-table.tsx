"use client";

import { useMemo } from "react";

import type { DataTableColumn } from "@/components";
import type { DashboardTableQuery } from "@/features/dashboard";
import { apiQuery } from "@/lib";
import type { components } from "@/lib";
import { DashboardGovernmentDeleteDialog } from "../components/dashboard-government-delete-dialog";
import { DashboardGovernmentDialog } from "../components/dashboard-government-dialog";

type ApiGovernment = components["schemas"]["Governorate"];
const emptyGovernments: ApiGovernment[] = [];
interface GovernmentsTableLabels {
  actions: string;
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
  const governmentsQuery = apiQuery.useQuery("get", "/governments", {
    params: {
      query: {
        keyword: query.keyword,
        limit: query.limit,
        page: query.page,
        sort: query.sort,
      },
    },
  });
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
      {
        id: "actions",
        header: labels.actions,
        cell: ({ row }) => (
          <div className="flex items-center gap-1">
            <DashboardGovernmentDialog government={row.original} />
            <DashboardGovernmentDeleteDialog government={row.original} />
          </div>
        ),
      },
    ],
    [
      currencyFormatter,
      labels.actions,
      labels.code,
      labels.name,
      labels.shippingPrice,
    ],
  );
  return {
    columns,
    error: governmentsQuery.error,
    fetching: governmentsQuery.isFetching,
    loading: governmentsQuery.isPending,
    pageCount: governmentsQuery.data?.paginationResult?.numberOfPages ?? 0,
    rowCount: governmentsQuery.data?.results ?? 0,
    rows: governmentsQuery.data?.data ?? emptyGovernments,
  };
}
