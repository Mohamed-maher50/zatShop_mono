"use client";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useQueryState, parseAsString } from "nuqs";
import SearchQueryInput from "@/features/dashboard/components/shared/SearchQueryInput";
import { useTranslations } from "next-intl";

const BrandFiltration = () => {
  const t = useTranslations("brands.filtration");
  // sort query param
  const [sort, setSort] = useQueryState(
    "sort",
    parseAsString.withDefault("-createdAt"),
  );
  // onSearch with debounce
  const onSortChange = (value: string) => setSort(value);
  return (
    <div className="bg-card border border-border rounded-xl p-4 md:p-6 mb-6">
      <div className="flex flex-col gap-4">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <SearchQueryInput />
          </div>
          <Select onValueChange={onSortChange}>
            <SelectTrigger className="w-full md:w-45">
              <SelectValue placeholder={t("sortBy")} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="-createdAt">{t("newestFirst")}</SelectItem>
              <SelectItem value="createdAt">{t("oldestFirst")}</SelectItem>
              <SelectItem value="name">{t("nameAZ")}</SelectItem>
              <SelectItem value="-name">{t("nameZA")}</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
    </div>
  );
};

export default BrandFiltration;
