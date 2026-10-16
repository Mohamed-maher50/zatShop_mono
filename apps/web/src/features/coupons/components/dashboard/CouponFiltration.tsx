import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import SearchQueryInput from "@/features/dashboard/components/shared/SearchQueryInput";
import { parseAsString, useQueryState } from "nuqs";
import { useTranslations } from "next-intl";

const CouponFiltration = () => {
  const t = useTranslations("coupons.filtration");
  const [sort, setSort] = useQueryState("sort", parseAsString.withDefault(""));
  const onSortChange = (value: string) => {
    setSort(value);
  };
  return (
    <div className="bg-card border border-border rounded-xl p-6 mb-6">
      <div className="flex flex-col gap-4">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <SearchQueryInput />
          </div>
          <Select value={sort || undefined} onValueChange={onSortChange}>
            <SelectTrigger className="w-full md:w-45">
              <SelectValue placeholder={t("status")} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t("allStatus")}</SelectItem>
              <SelectItem value="-active">{t("active")}</SelectItem>
              <SelectItem value="active">{t("inactive")}</SelectItem>
              <SelectItem value="expired">{t("expired")}</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="flex items-center gap-2">
          {/* <span className="text-sm text-muted-foreground">
							{filteredCoupons.length} coupon
							{filteredCoupons.length !== 1 ? "s" : ""} found
						</span>
						{(searchQuery || statusFilter !== "all") && (
							<Button
								variant="ghost"
								size="sm"
								onClick={() => {
									setSearchQuery("");
									setStatusFilter("all");
								}}
							>
								Clear filters
							</Button>
						)} */}
        </div>
      </div>
    </div>
  );
};

export default CouponFiltration;
