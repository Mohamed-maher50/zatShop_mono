"use client";

import { useMemo } from "react";

import type { DataTableColumn } from "@/components";
import type { DashboardTableQuery } from "@/features/dashboard";
import type { components } from "@/lib";
import { DashboardGovernmentDeleteDialog } from "../components/dashboard-government-delete-dialog";
import { DashboardGovernmentDialog } from "../components/dashboard-government-dialog";

type ApiGovernment = components["schemas"]["Governorate"];
interface GovernmentsTableLabels {
  actions: string;
  code: string;
  name: string;
  shippingPrice: string;
}

export function useGovernmentsTable({
  governments,
  labels,
  locale,
  query,
}: {
  governments: ApiGovernment[];
  labels: GovernmentsTableLabels;
  locale: string;
  query: DashboardTableQuery;
}) {
  const currencyFormatter = useMemo(
    () => new Intl.NumberFormat(locale, { currency: "EGP", style: "currency" }),
    [locale],
  );
  const columns = useMemo<DataTableColumn<ApiGovernment>[]>(
    () => [
      { accessorKey: "name", enableSorting: true, header: labels.name },
      {
        accessorKey: "code",
        enableSorting: true,
        header: labels.code,
        cell: ({ row }) => row.original.code ?? "-",
      },
      {
        accessorKey: "shappingPrice",
        enableSorting: true,
        header: labels.shippingPrice,
        cell: ({ row }) =>
          currencyFormatter.format(row.original.shappingPrice ?? 0),
      },
      {
        id: "actions",
        header: labels.actions,
        cell: ({ row }) => (
          <div className="flex items-center gap-1">
            <DashboardGovernmentDialog government={row.original} />
            <DashboardGovernmentDeleteDialog government={row.original} />
          </div>
        ),
      },
    ],
    [
      currencyFormatter,
      labels.actions,
      labels.code,
      labels.name,
      labels.shippingPrice,
    ],
  );
  const rows = useMemo(() => {
    const keyword = query.keyword?.trim().toLocaleLowerCase(locale);
    const filtered = keyword
      ? governments.filter((government) =>
          `${government.name} ${government.code ?? ""}`
            .toLocaleLowerCase(locale)
            .includes(keyword),
        )
      : governments;
    const fields = query.sort?.split(",").filter(Boolean) ?? [];
    if (fields.length === 0) return filtered;

    const collator = new Intl.Collator(locale, { numeric: true });
    return [...filtered].sort((left, right) => {
      for (const field of fields) {
        const descending = field.startsWith("-");
        const name = field.replace(/^-/, "");
        let comparison = 0;
        if (name === "shappingPrice") {
          comparison = (left.shappingPrice ?? 0) - (right.shappingPrice ?? 0);
        } else if (name === "code") {
          comparison = collator.compare(left.code ?? "", right.code ?? "");
        } else if (name === "name") {
          comparison = collator.compare(left.name, right.name);
        }
        if (comparison !== 0) return descending ? -comparison : comparison;
      }
      return 0;
    });
  }, [governments, locale, query.keyword, query.sort]);

  return {
    columns,
    rows,
  };
}
