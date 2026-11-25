"use client";

import { useLocale, useTranslations } from "next-intl";

import { DataTable } from "@/components";
import {
  DashboardTableFilters,
  TablePageLayout,
  useDataTableQueryParams,
} from "@/features/dashboard";
import { DashboardCityDialog } from "../components/dashboard-city-dialog";
import type {
  DashboardTableFilter,
  DashboardTableFilterKey,
} from "@/features/dashboard";
import { useCitiesTable } from "../hooks/use-cities-table";
import type { GovernmentOption } from "@/features/governments";
import type { components } from "@/lib";

const filterKeys = ["keyword"] satisfies DashboardTableFilterKey[];

export function DashboardCitiesView({
  cities,
  governments,
}: {
  cities: components["schemas"]["City"][];
  governments: GovernmentOption[];
}) {
  const locale = useLocale();
  const t = useTranslations("cities");
  const tableT = useTranslations("dashboard.table");
  const tableParams = useDataTableQueryParams({ filterKeys });
  const citiesTable = useCitiesTable({
    cities,
    governments,
    locale,
    labels: {
      active: t("table.active"),
      actions: t("table.actions"),
      government: t("table.government"),
      name: t("table.name"),
      no: tableT("no"),
      yes: tableT("yes"),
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
  ];
  return (
    <TablePageLayout
      actions={<DashboardCityDialog governments={governments} />}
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
          columns={citiesTable.columns}
          data={citiesTable.rows}
          emptyMessage={tableT("empty")}
          getRowId={(city) => city._id}
          sorting={tableParams.sorting}
          onSortingChange={tableParams.setSorting}
        />
      </div>
    </TablePageLayout>
  );
}
