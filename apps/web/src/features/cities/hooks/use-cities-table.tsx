"use client";

import { useMemo } from "react";

import type { DataTableColumn } from "@/components";
import { Badge } from "@/components/ui";
import { useAccessToken } from "@/features/auth";
import type { DashboardTableQuery } from "@/features/dashboard";
import { apiQuery } from "@/lib";
import type { components } from "@/lib";

type ApiCity = components["schemas"]["City"];
const emptyCities: ApiCity[] = [];
interface CitiesTableLabels {
  active: string;
  government: string;
  name: string;
  no: string;
  yes: string;
}

export function useCitiesTable({
  labels,
  query,
}: {
  labels: CitiesTableLabels;
  query: DashboardTableQuery;
}) {
  const { accessToken, loading: authenticationLoading } = useAccessToken();
  const citiesQuery = apiQuery.useQuery(
    "get",
    "/cities",
    {
      headers: accessToken
        ? { Authorization: `Bearer ${accessToken}` }
        : undefined,
      params: {
        query: {
          government_id: query.government_id,
          keyword: query.keyword,
          limit: query.limit,
          page: query.page,
          sort: query.sort,
        },
      },
    },
    { enabled: !authenticationLoading },
  );
  const columns = useMemo<DataTableColumn<ApiCity>[]>(
    () => [
      { accessorKey: "name", enableSorting: true, header: labels.name },
      {
        id: "government_id",
        enableSorting: false,
        header: labels.government,
        cell: ({ row }) =>
          typeof row.original.government_id === "string"
            ? row.original.government_id
            : row.original.government_id.name,
      },
      {
        accessorKey: "isActive",
        enableSorting: true,
        header: labels.active,
        cell: ({ row }) => (
          <Badge variant={row.original.isActive ? "default" : "secondary"}>
            {row.original.isActive ? labels.yes : labels.no}
          </Badge>
        ),
      },
    ],
    [labels.active, labels.government, labels.name, labels.no, labels.yes],
  );
  return {
    columns,
    error: citiesQuery.error,
    fetching: citiesQuery.isFetching,
    loading: authenticationLoading || citiesQuery.isPending,
    pageCount: citiesQuery.data?.paginationResult?.numberOfPages ?? 0,
    rowCount: citiesQuery.data?.results ?? 0,
    rows: citiesQuery.data?.data ?? emptyCities,
  };
}
