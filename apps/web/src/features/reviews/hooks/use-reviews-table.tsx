"use client";

import { useMemo } from "react";

import type { DataTableColumn } from "@/components";
import { useAccessToken } from "@/features/auth";
import type { DashboardTableQuery } from "@/features/dashboard";
import { apiQuery } from "@/lib";
import type { components } from "@/lib";
import { DashboardReviewDeleteDialog } from "../components/dashboard-review-delete-dialog";

type ApiReview = components["schemas"]["Review"];
const emptyReviews: ApiReview[] = [];
interface ReviewsTableLabels {
  actions: string;
  createdAt: string;
  customer: string;
  rating: string;
  review: string;
}

export function useReviewsTable({
  labels,
  locale,
  query,
}: {
  labels: ReviewsTableLabels;
  locale: string;
  query: DashboardTableQuery;
}) {
  const { accessToken, loading: authenticationLoading } = useAccessToken();
  const rating = Number(query.rating);
  const reviewsQuery = apiQuery.useQuery(
    "get",
    "/reviews",
    {
      headers: accessToken
        ? { Authorization: `Bearer ${accessToken}` }
        : undefined,
      params: {
        query: {
          limit: query.limit,
          page: query.page,
          product: query.product,
          rating:
            Number.isFinite(rating) && rating >= 1 && rating <= 5
              ? rating
              : undefined,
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
  const columns = useMemo<DataTableColumn<ApiReview>[]>(
    () => [
      { accessorKey: "review", enableSorting: true, header: labels.review },
      {
        accessorKey: "rating",
        enableSorting: true,
        header: labels.rating,
        cell: ({ row }) => row.original.rating ?? "-",
      },
      {
        id: "user",
        enableSorting: false,
        header: labels.customer,
        cell: ({ row }) =>
          typeof row.original.user === "string"
            ? row.original.user
            : (row.original.user.name ?? row.original.user._id ?? "-"),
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
        cell: ({ row }) => <DashboardReviewDeleteDialog review={row.original} />,
      },
    ],
    [
      dateFormatter,
      labels.actions,
      labels.createdAt,
      labels.customer,
      labels.rating,
      labels.review,
    ],
  );
  return {
    columns,
    error: reviewsQuery.error,
    fetching: reviewsQuery.isFetching,
    loading: authenticationLoading || reviewsQuery.isPending,
    pageCount: reviewsQuery.data?.paginationResult?.numberOfPages ?? 0,
    rowCount: reviewsQuery.data?.results ?? 0,
    rows: reviewsQuery.data?.data ?? emptyReviews,
  };
}
