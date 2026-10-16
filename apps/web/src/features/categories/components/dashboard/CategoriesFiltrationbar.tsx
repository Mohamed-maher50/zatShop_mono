import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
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

const CategoriesFiltrationbar = () => {
  const t = useTranslations("categories.filtration");
  const [sort, setSort] = useQueryState(
    "sort",
    parseAsString.withDefault("-createdAt"),
  );
  const onSortChange = (value: string) => {
    setSort(value);
  };
  return (
    <div>
      <div className="flex flex-col md:flex-row gap-4">
        <div className="flex-1 relative">
          <SearchQueryInput />
        </div>
        <Select value={undefined} onValueChange={onSortChange}>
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
  );
};

export default CategoriesFiltrationbar;
