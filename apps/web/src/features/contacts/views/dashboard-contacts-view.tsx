"use client";

import { useTranslations } from "next-intl";

import { DataTable } from "@/components";
import {
  CustomPagination,
  DashboardTableFilters,
  TablePageLayout,
  useDataTableQueryParams,
} from "@/features/dashboard";
import type {
  DashboardTableFilter,
  DashboardTableFilterKey,
} from "@/features/dashboard";
import { useContactsTable } from "../hooks/use-contacts-table";

const filterKeys = [
  "keyword",
  "status",
  "subject",
] satisfies DashboardTableFilterKey[];

export function DashboardContactsView() {
  const t = useTranslations("contacts");
  const tableT = useTranslations("dashboard.table");
  const tableParams = useDataTableQueryParams({ filterKeys });
  const subjects = {
    feedback: t("table.feedback"),
    order: t("table.order"),
    other: t("table.other"),
    partnership: t("table.partnership"),
    product: t("table.product"),
  };
  const statuses = { closed: t("table.closed"), open: t("table.open") };
  const contactsTable = useContactsTable({
    labels: {
      actions: t("table.actions"),
      email: t("table.email"),
      message: t("table.message"),
      name: t("table.name"),
      status: t("table.status"),
      statuses,
      subject: t("table.subject"),
      subjects,
    },
    query: tableParams.query,
  });
  const filters: DashboardTableFilter[] = [
    {
      key: "keyword",
      label: t("table.search"),
      placeholder: t("table.search"),
      type: "search",
    },
    {
      key: "status",
      label: t("table.status"),
      options: Object.entries(statuses).map(([value, label]) => ({
        label,
        value,
      })),
      type: "select",
    },
    {
      key: "subject",
      label: t("table.subject"),
      options: Object.entries(subjects).map(([value, label]) => ({
        label,
        value,
      })),
      type: "select",
    },
  ];
  return (
    <TablePageLayout subtitle={t("subtitle")} title={t("title")}>
      <DashboardTableFilters
        allLabel={tableT("all")}
        applyLabel={tableT("apply")}
        clearLabel={tableT("clear")}
        filters={filters}
        form={tableParams.form}
        label={tableT("filters")}
        onReset={tableParams.reset}
        onSubmit={tableParams.onSubmit}
      />
      <div className="flex flex-col gap-4">
        <DataTable
          columns={contactsTable.columns}
          data={contactsTable.rows}
          emptyMessage={tableT("empty")}
          errorMessage={contactsTable.error ? tableT("error") : undefined}
          getRowId={(contact, index) =>
            contact._id ?? `${contact.email}-${index}`
          }
          loading={contactsTable.loading}
          loadingLabel={tableT("loading")}
          sorting={tableParams.sorting}
          onSortingChange={tableParams.setSorting}
        />
        <CustomPagination
          disabled={contactsTable.fetching}
          nextLabel={tableT("next")}
          page={tableParams.page}
          pageCount={contactsTable.pageCount}
          pageSize={tableParams.pageSize}
          pageSizeLabel={tableT("pageSize")}
          previousLabel={tableT("previous")}
          summary={tableT("pagination", {
            count: contactsTable.pageCount,
            current: tableParams.page,
            total: contactsTable.rowCount,
          })}
          onPageChange={tableParams.setPage}
          onPageSizeChange={tableParams.setPageSize}
        />
      </div>
    </TablePageLayout>
  );
}
