import type { CatalogProduct } from "../data/catalog-products";
import type {
  CatalogueResult,
  CatalogueScope,
  CatalogueSearchParams,
  CatalogueSort,
} from "../types/catalogue.types";

const PAGE_SIZE = 12;
const sortOptions: CatalogueSort[] = [
  "featured",
  "price-low",
  "price-high",
  "rating",
  "name",
];

export function filterCatalogue(
  products: CatalogProduct[],
  params: CatalogueSearchParams,
  scope: CatalogueScope = {},
): CatalogueResult {
  const value = (key: string) => {
    const input = params[key];
    return (Array.isArray(input) ? (input[0] ?? "") : (input ?? "")).trim();
  };
  const price = (key: string) => {
    const input = value(key);
    const parsed = Number(input);
    return input !== "" && Number.isFinite(parsed) && parsed >= 0
      ? String(parsed)
      : "";
  };
  let min = price("min");
  let max = price("max");
  if (min && max && Number(min) > Number(max)) [min, max] = [max, min];
  const requestedSort = value("sort");
  const sort =
    sortOptions.find((option) => option === requestedSort) ?? "featured";
  const filters = {
    q: value("q").slice(0, 160),
    category: scope.category ?? value("category"),
    subcategory: scope.subcategory ?? value("subcategory"),
    sort,
    min,
    max,
  };
  const tokens = filters.q.toLocaleLowerCase("en").split(/\s+/).filter(Boolean);
  const filtered = products.filter((product) => {
    const text =
      `${product.name} ${product.category} ${product.subcategory} ${product.badge}`.toLocaleLowerCase(
        "en",
      );
    return (
      tokens.every((token) => text.includes(token)) &&
      (!filters.category || product.categorySlug === filters.category) &&
      (!filters.subcategory ||
        product.subcategorySlug === filters.subcategory) &&
      (!min || product.amount >= Number(min)) &&
      (!max || product.amount <= Number(max))
    );
  });
  filtered.sort((a, b) =>
    sort === "price-low"
      ? a.amount - b.amount
      : sort === "price-high"
        ? b.amount - a.amount
        : sort === "rating"
          ? b.rating - a.rating
          : sort === "name"
            ? a.name.localeCompare(b.name, "en")
            : 0,
  );
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const requestedPage = Number(value("page"));
  const page = Number.isFinite(requestedPage)
    ? Math.min(totalPages, Math.max(1, Math.floor(requestedPage)))
    : 1;
  const categories = Array.from(
    new Map(
      products.map((product) => [
        product.categorySlug,
        { slug: product.categorySlug, name: product.category },
      ]),
    ).values(),
  );
  const subcategories = Array.from(
    new Map(
      products
        .filter(
          (
            product,
          ): product is typeof product & {
            subcategory: string;
            subcategorySlug: string;
          } =>
            typeof product.subcategory === "string" &&
            typeof product.subcategorySlug === "string",
        )
        .map((product) => [
          `${product.categorySlug}/${product.subcategorySlug}`,
          {
            slug: product.subcategorySlug,
            name: product.subcategory,
            category: product.categorySlug,
          },
        ]),
    ).values(),
  );
  return {
    products: filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
    total: filtered.length,
    page,
    totalPages,
    pageSize: PAGE_SIZE,
    filters,
    scope,
    categories,
    subcategories,
  };
}
