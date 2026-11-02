"use client";

import { useMemo } from "react";

import type { DataTableColumn } from "@/components";
import { Badge } from "@/components/ui";
import type { DashboardTableQuery } from "@/features/dashboard";
import { apiQuery } from "@/lib";
import type { components } from "@/lib";
import { DashboardCityDeleteDialog } from "../components/dashboard-city-delete-dialog";
import { DashboardCityDialog } from "../components/dashboard-city-dialog";

type ApiCity = components["schemas"]["City"];
const emptyCities: ApiCity[] = [];
interface CitiesTableLabels {
  active: string;
  actions: string;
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
  const citiesQuery = apiQuery.useQuery("get", "/cities", {
    params: {
      query: {
        government_id: query.government_id,
        keyword: query.keyword,
        limit: query.limit,
        page: query.page,
        sort: query.sort,
      },
    },
  });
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
      {
        id: "actions",
        header: labels.actions,
        cell: ({ row }) => (
          <div className="flex items-center gap-1">
            <DashboardCityDialog city={row.original} />
            <DashboardCityDeleteDialog city={row.original} />
          </div>
        ),
      },
    ],
    [
      labels.active,
      labels.actions,
      labels.government,
      labels.name,
      labels.no,
      labels.yes,
    ],
  );
  return {
    columns,
    error: citiesQuery.error,
    fetching: citiesQuery.isFetching,
    loading: citiesQuery.isPending,
    pageCount: citiesQuery.data?.paginationResult?.numberOfPages ?? 0,
    rowCount: citiesQuery.data?.results ?? 0,
    rows: citiesQuery.data?.data ?? emptyCities,
  };
}
