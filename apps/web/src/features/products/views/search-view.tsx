import Link from "next/link";
import { CatalogueResults } from "../components/catalogue-results";
import type { CatalogueResult } from "../types/catalogue.types";

export function SearchView({
  locale,
  result,
}: {
  locale: string;
  result: CatalogueResult;
}) {
  return (
    <main id="main" className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-12">
      <nav
        aria-label="Breadcrumb"
        className="py-6 text-xs text-muted-foreground"
      >
        <Link href={`/${locale}`} className="hover:underline">
          Home
        </Link>
        <span className="mx-3" aria-hidden="true">
          /
        </span>
        <span aria-current="page">Search</span>
      </nav>
      <div className="pb-9 pt-5 sm:pb-12">
        <p className="mb-4 text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
          Discover your next favourite
        </p>
        <h1 className="max-w-3xl break-words text-4xl font-medium tracking-[-0.05em] sm:text-5xl">
          {result.filters.q
            ? `Results for “${result.filters.q}”`
            : "Good things, all in one place."}
        </h1>
        <p className="mt-5 text-sm leading-7 text-muted-foreground">
          Search the collection or explore by category, size, and price.
        </p>
      </div>
      <CatalogueResults result={result} basePath={`/${locale}/search`} />
    </main>
  );
}
