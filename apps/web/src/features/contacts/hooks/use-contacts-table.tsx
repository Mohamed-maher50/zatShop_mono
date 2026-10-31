"use client";

import { useMemo } from "react";

import type { DataTableColumn } from "@/components";
import { Badge } from "@/components/ui";
import { useAccessToken } from "@/features/auth";
import type { DashboardTableQuery } from "@/features/dashboard";
import { apiQuery } from "@/lib";
import type { components } from "@/lib";
import { DashboardContactActions } from "../components/dashboard-contact-actions";

type ApiContact = components["schemas"]["Contact"];
const emptyContacts: ApiContact[] = [];
interface ContactsTableLabels {
  actions: string;
  email: string;
  message: string;
  name: string;
  status: string;
  subject: string;
  statuses: Record<ApiContact["status"], string>;
  subjects: Record<ApiContact["subject"], string>;
}

export function useContactsTable({
  labels,
  query,
}: {
  labels: ContactsTableLabels;
  query: DashboardTableQuery;
}) {
  const { accessToken, loading: authenticationLoading } = useAccessToken();
  const contactsQuery = apiQuery.useQuery(
    "get",
    "/contacts",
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
          status:
            query.status === "open" || query.status === "closed"
              ? query.status
              : undefined,
          subject:
            query.subject === "product" ||
            query.subject === "order" ||
            query.subject === "feedback" ||
            query.subject === "partnership" ||
            query.subject === "other"
              ? query.subject
              : undefined,
        },
      },
    },
    { enabled: !authenticationLoading },
  );
  const columns = useMemo<DataTableColumn<ApiContact>[]>(
    () => [
      { accessorKey: "name", enableSorting: true, header: labels.name },
      { accessorKey: "email", enableSorting: true, header: labels.email },
      {
        accessorKey: "subject",
        enableSorting: true,
        header: labels.subject,
        cell: ({ row }) => labels.subjects[row.original.subject],
      },
      {
        accessorKey: "status",
        enableSorting: true,
        header: labels.status,
        cell: ({ row }) => (
          <Badge
            variant={row.original.status === "open" ? "default" : "secondary"}
          >
            {labels.statuses[row.original.status]}
          </Badge>
        ),
      },
      {
        accessorKey: "message",
        enableSorting: false,
        header: labels.message,
        cell: ({ row }) => (
          <span className="line-clamp-2 max-w-md">{row.original.message}</span>
        ),
      },
      {
        id: "actions",
        header: labels.actions,
        cell: ({ row }) => <DashboardContactActions contact={row.original} />,
      },
    ],
    [
      labels.actions,
      labels.email,
      labels.message,
      labels.name,
      labels.status,
      labels.statuses.closed,
      labels.statuses.open,
      labels.subject,
      labels.subjects.feedback,
      labels.subjects.order,
      labels.subjects.other,
      labels.subjects.partnership,
      labels.subjects.product,
    ],
  );
  return {
    columns,
    error: contactsQuery.error,
    fetching: contactsQuery.isFetching,
    loading: authenticationLoading || contactsQuery.isPending,
    pageCount: contactsQuery.data?.paginationResult?.numberOfPages ?? 0,
    rowCount: contactsQuery.data?.results ?? 0,
    rows: contactsQuery.data?.data ?? emptyContacts,
  };
}
