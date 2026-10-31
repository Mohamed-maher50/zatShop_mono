"use client";

import { useMemo } from "react";
import { useLocale, useTranslations } from "next-intl";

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
import { useUsersTable } from "../hooks/use-users-table";
import { DashboardUserDialog } from "../components/dashboard-user-dialog";

const filterKeys = ["keyword", "role"] satisfies DashboardTableFilterKey[];

export function DashboardUsersView() {
  const locale = useLocale();
  const t = useTranslations("users");
  const tableT = useTranslations("dashboard.table");
  const tableParams = useDataTableQueryParams({ filterKeys });
  const usersTable = useUsersTable({
    labels: {
      actions: t("table.actions"),
      admin: t("table.admin"),
      createdAt: t("table.createdAt"),
      email: t("table.email"),
      manager: t("table.manager"),
      name: t("table.name"),
      role: t("table.role"),
      user: t("table.user"),
    },
    locale,
    query: tableParams.query,
  });
  const filters = useMemo<DashboardTableFilter[]>(
    () => [
      {
        key: "keyword",
        label: t("table.search"),
        placeholder: t("table.search"),
        type: "search",
      },
      {
        key: "role",
        label: t("table.role"),
        options: [
          { label: t("table.user"), value: "user" },
          { label: t("table.manager"), value: "manager" },
          { label: t("table.admin"), value: "admin" },
        ],
        type: "select",
      },
    ],
    [t],
  );

  return (
    <TablePageLayout actions={<DashboardUserDialog />} subtitle={t("subtitle")} title={t("title")}>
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
          columns={usersTable.columns}
          data={usersTable.rows}
          emptyMessage={tableT("empty")}
          errorMessage={usersTable.error ? tableT("error") : undefined}
          getRowId={(user, index) => user._id ?? `${user.email}-${index}`}
          loading={usersTable.loading}
          loadingLabel={tableT("loading")}
          sorting={tableParams.sorting}
          onSortingChange={tableParams.setSorting}
        />
        <CustomPagination
          disabled={usersTable.fetching}
          nextLabel={tableT("next")}
          page={tableParams.page}
          pageCount={usersTable.pageCount}
          pageSize={tableParams.pageSize}
          pageSizeLabel={tableT("pageSize")}
          previousLabel={tableT("previous")}
          summary={tableT("pagination", {
            count: usersTable.pageCount,
            current: tableParams.page,
            total: usersTable.rowCount,
          })}
          onPageChange={tableParams.setPage}
          onPageSizeChange={tableParams.setPageSize}
        />
      </div>
    </TablePageLayout>
  );
}
