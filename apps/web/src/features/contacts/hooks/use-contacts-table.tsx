"use client";

import { useCallback, useMemo, useState } from "react";

import type { DataTableColumn } from "@/components";
import { Badge } from "@/components/ui";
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
  const [pendingStatuses, setPendingStatuses] = useState<
    Record<string, ApiContact["status"]>
  >({});
  const onStatusChange = useCallback(
    (id: string, status: ApiContact["status"] | null) => {
      setPendingStatuses((current) => {
        const next = { ...current };
        if (status === null) delete next[id];
        else next[id] = status;
        return next;
      });
    },
    [],
  );
  const statuses = useMemo(
    () => ({ open: labels.statuses.open, closed: labels.statuses.closed }),
    [labels.statuses.open, labels.statuses.closed],
  );
  const subjects = useMemo(
    () => ({
      product: labels.subjects.product,
      order: labels.subjects.order,
      feedback: labels.subjects.feedback,
      partnership: labels.subjects.partnership,
      other: labels.subjects.other,
    }),
    [
      labels.subjects.product,
      labels.subjects.order,
      labels.subjects.feedback,
      labels.subjects.partnership,
      labels.subjects.other,
    ],
  );
  const contactsQuery = apiQuery.useQuery("get", "/contacts", {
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
  });
  const columns = useMemo<DataTableColumn<ApiContact>[]>(
    () => [
      { accessorKey: "name", enableSorting: true, header: labels.name },
      { accessorKey: "email", enableSorting: true, header: labels.email },
      {
        accessorKey: "subject",
        enableSorting: true,
        header: labels.subject,
        cell: ({ row }) => subjects[row.original.subject],
      },
      {
        accessorKey: "status",
        enableSorting: true,
        header: labels.status,
        cell: ({ row }) => (
          <Badge
            variant={row.original.status === "open" ? "default" : "secondary"}
          >
            {statuses[row.original.status]}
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
        cell: ({ row }) => (
          <DashboardContactActions
            contact={row.original}
            onStatusChange={onStatusChange}
          />
        ),
      },
    ],
    [
      labels.actions,
      onStatusChange,
      labels.email,
      labels.message,
      labels.name,
      labels.status,
      statuses,
      labels.subject,
      subjects,
    ],
  );
  return {
    columns,
    error: contactsQuery.error,
    fetching: contactsQuery.isFetching,
    loading: contactsQuery.isPending,
    pageCount: contactsQuery.data?.paginationResult?.numberOfPages ?? 0,
    rowCount: contactsQuery.data?.results ?? 0,
    rows: (contactsQuery.data?.data ?? emptyContacts).map((contact) =>
      contact._id && pendingStatuses[contact._id]
        ? { ...contact, status: pendingStatuses[contact._id] }
        : contact,
    ),
  };
}
