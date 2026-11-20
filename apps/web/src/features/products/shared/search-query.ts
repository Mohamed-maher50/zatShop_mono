import {
  createLoader,
  parseAsInteger,
  parseAsString,
  parseAsStringLiteral,
  type inferParserType,
} from "nuqs/server";

export const searchQueryParsers = {
  q: parseAsString.withDefault(""),
  category: parseAsString.withDefault(""),
  subcategory: parseAsString.withDefault(""),
  min: parseAsString.withDefault(""),
  max: parseAsString.withDefault(""),
  sort: parseAsStringLiteral([
    "featured",
    "price-low",
    "price-high",
    "rating",
    "name",
  ] as const).withDefault("featured"),
  page: parseAsInteger.withDefault(1),
};

export type SearchQuery = inferParserType<typeof searchQueryParsers>;
export const loadSearchQuery = createLoader(searchQueryParsers);
