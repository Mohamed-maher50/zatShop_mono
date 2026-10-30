export const dashboardTableFilterKeys = [
  "active",
  "brand",
  "category",
  "government_id",
  "isActive",
  "isDelivered",
  "isPaid",
  "keyword",
  "product",
  "rating",
  "role",
  "status",
  "subject",
] as const;

export type DashboardTableFilterKey = (typeof dashboardTableFilterKeys)[number];

export interface DashboardTableFilterOption {
  label: string;
  value: string;
}

export interface DashboardTableFilter {
  key: DashboardTableFilterKey;
  label: string;
  options?: DashboardTableFilterOption[];
  placeholder?: string;
  type: "search" | "select";
}

export interface DashboardTableQuery {
  active?: string;
  brand?: string;
  category?: string;
  government_id?: string;
  isActive?: string;
  isDelivered?: string;
  isPaid?: string;
  keyword?: string;
  limit: number;
  page: number;
  product?: string;
  rating?: string;
  role?: string;
  sort?: string;
  status?: string;
  subject?: string;
}
