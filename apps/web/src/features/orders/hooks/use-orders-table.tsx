"use client";

import { useMemo } from "react";

import type { DataTableColumn } from "@/components";
import { Badge } from "@/components/ui";
import { useAccessToken } from "@/features/auth";
import type { DashboardTableQuery } from "@/features/dashboard";
import { apiQuery } from "@/lib";
import type { components } from "@/lib";
import { DashboardOrderActions } from "../components/dashboard-order-actions";

type ApiOrder = components["schemas"]["Order"];
const emptyOrders: ApiOrder[] = [];
interface OrdersTableLabels {
  actions: string;
  customer: string;
  delivered: string;
  no: string;
  paid: string;
  publicId: string;
  total: string;
  yes: string;
}

export function useOrdersTable({
  labels,
  locale,
  query,
}: {
  labels: OrdersTableLabels;
  locale: string;
  query: DashboardTableQuery;
}) {
  const { accessToken, loading: authenticationLoading } = useAccessToken();
  const ordersQuery = apiQuery.useQuery(
    "get",
    "/orders",
    {
      headers: accessToken
        ? { Authorization: `Bearer ${accessToken}` }
        : undefined,
      params: {
        query: {
          isDelivered:
            query.isDelivered === "true"
              ? true
              : query.isDelivered === "false"
                ? false
                : undefined,
          isPaid:
            query.isPaid === "true"
              ? true
              : query.isPaid === "false"
                ? false
                : undefined,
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
  const columns = useMemo<DataTableColumn<ApiOrder>[]>(
    () => [
      {
        accessorKey: "publicId",
        enableSorting: true,
        header: labels.publicId,
        cell: ({ row }) => row.original.publicId ?? row.original._id ?? "-",
      },
      {
        id: "user",
        enableSorting: false,
        header: labels.customer,
        cell: ({ row }) =>
          typeof row.original.user === "string"
            ? row.original.user
            : (row.original.user.name ??
              row.original.user.email ??
              row.original.user._id ??
              "-"),
      },
      {
        accessorKey: "totalOrderPrice",
        enableSorting: true,
        header: labels.total,
        cell: ({ row }) =>
          currencyFormatter.format(row.original.totalOrderPrice ?? 0),
      },
      {
        accessorKey: "isPaid",
        enableSorting: true,
        header: labels.paid,
        cell: ({ row }) => (
          <Badge variant={row.original.isPaid ? "default" : "secondary"}>
            {row.original.isPaid ? labels.yes : labels.no}
          </Badge>
        ),
      },
      {
        accessorKey: "isDelivered",
        enableSorting: true,
        header: labels.delivered,
        cell: ({ row }) => (
          <Badge variant={row.original.isDelivered ? "default" : "secondary"}>
            {row.original.isDelivered ? labels.yes : labels.no}
          </Badge>
        ),
      },
      {
        id: "actions",
        header: labels.actions,
        cell: ({ row }) => <DashboardOrderActions order={row.original} />,
      },
    ],
    [
      currencyFormatter,
      labels.actions,
      labels.customer,
      labels.delivered,
      labels.no,
      labels.paid,
      labels.publicId,
      labels.total,
      labels.yes,
    ],
  );
  return {
    columns,
    error: ordersQuery.error,
    fetching: ordersQuery.isFetching,
    loading: authenticationLoading || ordersQuery.isPending,
    pageCount: ordersQuery.data?.paginationResult?.numberOfPages ?? 0,
    rowCount: ordersQuery.data?.results ?? 0,
    rows: ordersQuery.data?.data ?? emptyOrders,
  };
}
