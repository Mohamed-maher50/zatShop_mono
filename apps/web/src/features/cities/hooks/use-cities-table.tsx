"use client";

import { useMemo } from "react";

import type { DataTableColumn } from "@/components";
import { Badge } from "@/components/ui";
import type { DashboardTableQuery } from "@/features/dashboard";
import type { components } from "@/lib";
import type { GovernmentOption } from "@/features/governments";
import { DashboardCityDeleteDialog } from "../components/dashboard-city-delete-dialog";
import { DashboardCityDialog } from "../components/dashboard-city-dialog";

type ApiCity = components["schemas"]["City"];
interface CitiesTableLabels {
  active: string;
  actions: string;
  government: string;
  name: string;
  no: string;
  yes: string;
}

export function useCitiesTable({
  cities,
  governments,
  labels,
  locale,
  query,
}: {
  cities: ApiCity[];
  governments: GovernmentOption[];
  labels: CitiesTableLabels;
  locale: string;
  query: DashboardTableQuery;
}) {
  const columns = useMemo<DataTableColumn<ApiCity>[]>(
    () => [
      { accessorKey: "name", enableSorting: true, header: labels.name },
      {
        id: "government_id",
        enableSorting: false,
        header: labels.government,
        cell: ({ row }) =>
          typeof row.original.government_id === "string"
            ? row.original.government_id
            : row.original.government_id.name,
      },
      {
        accessorKey: "isActive",
        enableSorting: true,
        header: labels.active,
        cell: ({ row }) => (
          <Badge variant={row.original.isActive ? "default" : "secondary"}>
            {row.original.isActive ? labels.yes : labels.no}
          </Badge>
        ),
      },
      {
        id: "actions",
        header: labels.actions,
        cell: ({ row }) => (
          <div className="flex items-center gap-1">
            <DashboardCityDialog
              city={row.original}
              governments={governments}
            />
            <DashboardCityDeleteDialog city={row.original} />
          </div>
        ),
      },
    ],
    [
      labels.active,
      labels.actions,
      labels.government,
      labels.name,
      labels.no,
      labels.yes,
      governments,
    ],
  );
  const rows = useMemo(() => {
    const keyword = query.keyword?.trim().toLocaleLowerCase(locale);
    const filtered = cities.filter((city) => {
      const governmentId =
        typeof city.government_id === "string"
          ? city.government_id
          : city.government_id._id;
      return (
        (!query.government_id || query.government_id === governmentId) &&
        (!keyword || city.name.toLocaleLowerCase(locale).includes(keyword))
      );
    });
    const fields = query.sort?.split(",").filter(Boolean) ?? [];
    if (fields.length === 0) return filtered;

    const collator = new Intl.Collator(locale, { numeric: true });
    return filtered.sort((left, right) => {
      for (const field of fields) {
        const descending = field.startsWith("-");
        const name = field.replace(/^-/, "");
        let comparison = 0;
        if (name === "isActive") {
          comparison =
            Number(Boolean(left.isActive)) - Number(Boolean(right.isActive));
        } else if (name === "name") {
          comparison = collator.compare(left.name, right.name);
        }
        if (comparison !== 0) return descending ? -comparison : comparison;
      }
      return 0;
    });
  }, [cities, locale, query.government_id, query.keyword, query.sort]);

  return {
    columns,
    rows,
  };
}
