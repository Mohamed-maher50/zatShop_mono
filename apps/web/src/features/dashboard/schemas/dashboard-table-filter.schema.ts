import { z } from "zod";

import { dashboardTableFilterKeys } from "../types/dashboard-table.types";

const filterValue = z.string().trim().max(100);

export const dashboardTableFilterSchema = z.object({
  active: filterValue,
  brand: filterValue,
  category: filterValue,
  government_id: filterValue,
  isActive: filterValue,
  isDelivered: filterValue,
  isPaid: filterValue,
  keyword: filterValue,
  product: filterValue,
  rating: filterValue,
  role: filterValue,
  status: filterValue,
  subject: filterValue,
});

export type DashboardTableFilterValues = z.infer<
  typeof dashboardTableFilterSchema
>;

export const dashboardTableFilterDefaults = Object.fromEntries(
  dashboardTableFilterKeys.map((key) => [key, ""]),
) as DashboardTableFilterValues;
