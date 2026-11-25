"use client";

import { useLocale, useTranslations } from "next-intl";

import { DataTable } from "@/components";
import {
  DashboardTableFilters,
  TablePageLayout,
  useDataTableQueryParams,
} from "@/features/dashboard";
import type {
  DashboardTableFilter,
  DashboardTableFilterKey,
} from "@/features/dashboard";
import { DashboardGovernmentDialog } from "../components/dashboard-government-dialog";
import { useGovernmentsTable } from "../hooks/use-governments-table";
import type { components } from "@/lib";

const filterKeys = ["keyword"] satisfies DashboardTableFilterKey[];

export function DashboardGovernmentsView({
  governments,
}: {
  governments: components["schemas"]["Governorate"][];
}) {
  const locale = useLocale();
  const t = useTranslations("governments");
  const tableT = useTranslations("dashboard.table");
  const tableParams = useDataTableQueryParams({ filterKeys });
  const governmentsTable = useGovernmentsTable({
    governments,
    labels: {
      actions: t("table.actions"),
      code: t("table.code"),
      name: t("table.name"),
      shippingPrice: t("table.shippingPrice"),
    },
    locale,
    query: tableParams.query,
  });
  const filters: DashboardTableFilter[] = [
    {
      key: "keyword",
      label: t("table.search"),
      placeholder: t("table.search"),
      type: "search",
    },
  ];
  return (
    <TablePageLayout
      actions={<DashboardGovernmentDialog />}
      subtitle={t("subtitle")}
      title={t("title")}
    >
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
          columns={governmentsTable.columns}
          data={governmentsTable.rows}
          emptyMessage={tableT("empty")}
          getRowId={(government) => government._id}
          sorting={tableParams.sorting}
          onSortingChange={tableParams.setSorting}
        />
      </div>
    </TablePageLayout>
  );
}
