"use client";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useTranslations } from "next-intl";

import { parseAsString, useQueryStates } from "nuqs";
export function useOrdersQuery() {
  return useQueryStates({
    keywords: parseAsString.withDefault(""),
    isPaid: parseAsString.withDefault("all"),
    isDelivered: parseAsString.withDefault("all"),
    paymentMethodType: parseAsString.withDefault("all"),
    sort: parseAsString.withDefault("-createdAt"),
  });
}
import { Button } from "@/components/ui/button";
import useRestQuery from "@/hooks/use-restQuery";
const OrdersFiltration = () => {
  const [query, setQuery] = useOrdersQuery();

  // قراءة القيم
  const { isPaid, isDelivered, paymentMethodType, sort } = query;
  const restQuery = useRestQuery();
  const tFiltration = useTranslations("orders.filtration");

  const handleQueryChange = (key: string) => (val: string) =>
    setQuery({ [key]: val });
  return (
    <div className="bg-card border border-border rounded-xl p-6 mb-6">
      <div className="flex flex-col gap-4">
        <div className="flex flex-col md:flex-row gap-4">
          <Select value={isPaid} onValueChange={handleQueryChange("isPaid")}>
            <SelectTrigger className="w-full md:w-45">
              <SelectValue placeholder={tFiltration("paymentStatus")} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{tFiltration("allPayments")}</SelectItem>
              <SelectItem value="true">{tFiltration("paid")}</SelectItem>
              <SelectItem value="false">{tFiltration("unpaid")}</SelectItem>
            </SelectContent>
          </Select>
          <Select
            value={isDelivered}
            onValueChange={handleQueryChange("isDelivered")}
          >
            <SelectTrigger className="w-full md:w-45">
              <SelectValue placeholder={tFiltration("deliveryStatus")} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{tFiltration("allOrders")}</SelectItem>
              <SelectItem value="true">{tFiltration("delivered")}</SelectItem>
              <SelectItem value="false">{tFiltration("pending")}</SelectItem>
            </SelectContent>
          </Select>
          <Select
            value={paymentMethodType}
            onValueChange={handleQueryChange("paymentMethodType")}
          >
            <SelectTrigger className="w-full md:w-45">
              <SelectValue placeholder={tFiltration("paymentMethod")} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{tFiltration("allMethods")}</SelectItem>
              <SelectItem value="card">{tFiltration("card")}</SelectItem>
              <SelectItem value="cash">{tFiltration("cash")}</SelectItem>
            </SelectContent>
          </Select>
          <Select value={sort} onValueChange={handleQueryChange("sort")}>
            <SelectTrigger className="w-full md:w-45">
              <SelectValue placeholder={tFiltration("sortBy")} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="-createdAt">
                {tFiltration("newestFirst")}
              </SelectItem>
              <SelectItem value="totalOrderPrice">
                {tFiltration("totalLowToHigh")}
              </SelectItem>
              <SelectItem value="-totalOrderPrice">
                {tFiltration("totalHighToLow")}
              </SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">
            {/* {filteredOrders.length} {tFiltration("ordersFound")}
               {filteredOrders.length !== 1 ? "s" : ""} {tFiltration("found")} */}
          </span>
          <Button onClick={restQuery} variant="ghost" size="sm">
            {tFiltration("clearFilters")}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default OrdersFiltration;
