"use client";

import { useMemo } from "react";

import type { DataTableColumn } from "@/components";
import { Badge } from "@/components/ui";
import type { DashboardTableQuery } from "@/features/dashboard";
import { apiQuery } from "@/lib";
import type { components } from "@/lib";
import { DashboardCouponDialog } from "../components/dashboard-coupon-dialog";
import { DashboardCouponDeleteDialog } from "../components/dashboard-coupon-delete-dialog";

type ApiCoupon = components["schemas"]["Coupon"];
const emptyCoupons: ApiCoupon[] = [];

interface CouponsTableLabels {
  active: string;
  actions: string;
  discount: string;
  expire: string;
  name: string;
  no: string;
  percentage: string;
  fixed: string;
  type: string;
  yes: string;
}

export function useCouponsTable({
  labels,
  locale,
  query,
}: {
  labels: CouponsTableLabels;
  locale: string;
  query: DashboardTableQuery;
}) {
  const couponsQuery = apiQuery.useQuery("get", "/coupons", {
    params: {
      query: {
        active:
          query.active === "true"
            ? true
            : query.active === "false"
              ? false
              : undefined,
        keyword: query.keyword,
        limit: query.limit,
        page: query.page,
        sort: query.sort,
      },
    },
  });
  const dateFormatter = useMemo(
    () => new Intl.DateTimeFormat(locale, { dateStyle: "medium" }),
    [locale],
  );
  const columns = useMemo<DataTableColumn<ApiCoupon>[]>(
    () => [
      { accessorKey: "name", enableSorting: true, header: labels.name },
      {
        accessorKey: "discount",
        enableSorting: true,
        header: labels.discount,
        cell: ({ row }) =>
          row.original.type === "fixed"
            ? row.original.discount
            : `${row.original.discount}%`,
      },
      {
        accessorKey: "type",
        header: labels.type,
        cell: ({ row }) =>
          row.original.type === "fixed" ? labels.fixed : labels.percentage,
      },
      {
        accessorKey: "expire",
        enableSorting: true,
        header: labels.expire,
        cell: ({ row }) => dateFormatter.format(new Date(row.original.expire)),
      },
      {
        accessorKey: "active",
        enableSorting: true,
        header: labels.active,
        cell: ({ row }) => (
          <Badge variant={row.original.active ? "default" : "secondary"}>
            {row.original.active ? labels.yes : labels.no}
          </Badge>
        ),
      },
      {
        id: "actions",
        header: labels.actions,
        cell: ({ row }) => (
          <div className="flex items-center gap-1">
            <DashboardCouponDialog coupon={row.original} />
            <DashboardCouponDeleteDialog coupon={row.original} />
          </div>
        ),
      },
    ],
    [
      dateFormatter,
      labels.active,
      labels.actions,
      labels.discount,
      labels.expire,
      labels.fixed,
      labels.name,
      labels.no,
      labels.percentage,
      labels.type,
      labels.yes,
    ],
  );
  return {
    columns,
    error: couponsQuery.error,
    fetching: couponsQuery.isFetching,
    loading: couponsQuery.isPending,
    pageCount: couponsQuery.data?.paginationResult?.numberOfPages ?? 0,
    rowCount: couponsQuery.data?.results ?? 0,
    rows: couponsQuery.data?.data ?? emptyCoupons,
  };
}
