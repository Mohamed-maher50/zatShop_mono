import SearchQueryInput from "../shared/SearchQueryInput";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import { Button } from "../ui/button";
import { parseAsString, useQueryState } from "nuqs";
import { useQueryClient } from "@tanstack/react-query";
import { fetchCategories } from "@/features/categories/api";

import { useTranslations } from "next-intl";
import { AsyncSelect } from "../ui/AsyncSelect";
import { Category } from "@/types";
import { fetchBrand } from "@/features/brands/api";
import { useRouter, useSearchParams } from "next/navigation";

const ProductsFiltration = () => {
  const t = useTranslations();
  const [sort, setSort] = useQueryState("sort", parseAsString.withDefault(""));
  const [category, setCategory] = useQueryState(
    "category",
    parseAsString.withDefault("")
  );
  const [brands, setBrands] = useQueryState(
    "brand",
    parseAsString.withDefault("")
  );

  const searchParams = useSearchParams();

  const [stockFilter] = useQueryState(
    "variants.stock",
    parseAsString.withDefault("")
  );
  const queryClient = useQueryClient();

  // Filter and sort products
  const router = useRouter();
  // Sort products

  return (
    <div className="bg-card border border-border rounded-xl p-4 md:p-6 mb-6">
      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-3">
          <div className="relative">
            <SearchQueryInput />
          </div>
          <div className="flex  flex-wrap gap-3">
            <AsyncSelect
              fetcher={async (query) => {
                const categories = await queryClient.fetchQuery({
                  queryKey: ["categories", query],
                  queryFn: () => fetchCategories(`?keyword=${query}`),
                });
                return categories.data.data;
              }}
              noResultsMessage={t("common.noResult")}
              getOptionValue={(item: Category) => item._id}
              getDisplayValue={(item) => item.name}
              renderOption={(item) => <div>{item.name}</div>}
              value={category}
              label={t("categories.search")}
              placeholder={t("categories.search")}
              onChange={setCategory}
            />
            <AsyncSelect
              fetcher={async (query) => {
                const brands = await queryClient.fetchQuery({
                  queryKey: ["brands", query],
                  queryFn: () => fetchBrand(`?keyword=${query}`),
                });
                return brands.data.data;
              }}
              noResultsMessage={t("common.noResult")}
              getOptionValue={(item: Category) => item._id}
              getDisplayValue={(item) => item.name}
              renderOption={(item) => <div>{item.name}</div>}
              value={brands}
              label={t("brands.search")}
              placeholder={t("brands.search")}
              onChange={setBrands}
            />
            <Select
              value={stockFilter}
              onValueChange={(value) => {
                const stockOptions = [
                  "variants.stock[gt]",
                  "variants.stock[lt]",
                ];
                const urlSearchParams = new URLSearchParams(searchParams);
                stockOptions.forEach((sO) => urlSearchParams.delete(sO));
                if (value == "all")
                  return router.push(
                    `${location.pathname}?${urlSearchParams.toString()}`
                  );

                urlSearchParams.set(
                  `variants.stock${value.split(":")[0]}`,
                  value.split(":")[1]
                );
                return router.push(
                  `${location.pathname}?${urlSearchParams.toString()}`
                );
              }}
            >
              <SelectTrigger>
                <SelectValue placeholder={t("products.filtration.stock")} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">
                  {t("products.filtration.allStock")}
                </SelectItem>
                <SelectItem value="[gt]:10">
                  {t("products.filtration.inStock")}
                </SelectItem>
                <SelectItem value="[lt]:11">
                  {t("products.filtration.lowStock")}
                </SelectItem>
                <SelectItem value="[lt]:1">
                  {t("products.filtration.outOfStock")}
                </SelectItem>
              </SelectContent>
            </Select>
            <Select value={sort} onValueChange={setSort}>
              <SelectTrigger>
                <SelectValue placeholder={t("common.sort")} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="createdAt">{t("common.newest")}</SelectItem>
                <SelectItem value="-createdAt">{t("common.oldest")}</SelectItem>
                <SelectItem value="price">{t("common.highPrice")}</SelectItem>
                <SelectItem value="-price">{t("common.lowPrice")}</SelectItem>
                <SelectItem value="sold">{t("common.mostSold")}</SelectItem>
              </SelectContent>
            </Select>{" "}
            <Button
              variant="outline"
              size="sm"
              className="ms-auto"
              onClick={() => {
                const s = searchParams.keys();
                if (s.toArray().length == 0) return;
                router.push(location.pathname);
              }}
            >
              {t("common.clearFilters")}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductsFiltration;
