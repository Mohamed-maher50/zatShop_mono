"use client";

import { useMemo } from "react";

import type { DataTableColumn } from "@/components";
import { Badge } from "@/components/ui";
import { useAccessToken } from "@/features/auth";
import type { DashboardTableQuery } from "@/features/dashboard";
import { apiQuery } from "@/lib";
import type { components } from "@/lib";
import { DashboardUserDialog } from "../components/dashboard-user-dialog";
import { DashboardUserDeleteDialog } from "../components/dashboard-user-delete-dialog";

type ApiUser = components["schemas"]["User"];

const emptyUsers: ApiUser[] = [];

interface UsersTableLabels {
  actions: string;
  admin: string;
  createdAt: string;
  email: string;
  manager: string;
  name: string;
  role: string;
  user: string;
}

interface UseUsersTableOptions {
  labels: UsersTableLabels;
  locale: string;
  query: DashboardTableQuery;
}

export function useUsersTable({ labels, locale, query }: UseUsersTableOptions) {
  const { accessToken, loading: authenticationLoading } = useAccessToken();
  const usersQuery = apiQuery.useQuery(
    "get",
    "/users",
    {
      headers: accessToken
        ? { Authorization: `Bearer ${accessToken}` }
        : undefined,
      params: {
        query: {
          keyword: query.keyword,
          limit: query.limit,
          page: query.page,
          role:
            query.role === "admin" ||
            query.role === "manager" ||
            query.role === "user"
              ? query.role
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
  const columns = useMemo<DataTableColumn<ApiUser>[]>(
    () => [
      {
        accessorKey: "name",
        enableSorting: true,
        header: labels.name,
      },
      {
        accessorKey: "email",
        enableSorting: true,
        header: labels.email,
      },
      {
        accessorKey: "role",
        enableSorting: true,
        header: labels.role,
        cell: ({ row }) => (
          <Badge variant="secondary">{labels[row.original.role]}</Badge>
        ),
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
            <DashboardUserDialog user={row.original} />
            <DashboardUserDeleteDialog user={row.original} />
          </div>
        ),
      },
    ],
    [
      dateFormatter,
      labels.actions,
      labels.admin,
      labels.createdAt,
      labels.email,
      labels.manager,
      labels.name,
      labels.role,
      labels.user,
    ],
  );

  return {
    columns,
    error: usersQuery.error,
    fetching: usersQuery.isFetching,
    loading: authenticationLoading || usersQuery.isPending,
    pageCount: usersQuery.data?.paginationResult?.numberOfPages ?? 0,
    rowCount: usersQuery.data?.results ?? 0,
    rows: usersQuery.data?.data ?? emptyUsers,
  };
}
