import Link from "next/link";

import { Badge } from "@/components/ui/badge";

import { CatalogueResults } from "../components/catalogue-results";
import type { CatalogueResult } from "../types/catalogue.types";

interface ProductsViewProps {
  locale: string;
  result: CatalogueResult;
}

export function ProductsView({ locale, result }: ProductsViewProps) {
  return (
    <main
      id="main"
      className="mx-auto max-w-[1360px] px-5 pb-8 sm:px-8 lg:px-12"
    >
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
        <span aria-current="page">Products</span>
      </nav>

      <header className="flex flex-wrap items-end justify-between gap-6 pb-10 pt-5 sm:pb-14">
        <div>
          <p className="mb-4 text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
            The full collection
          </p>
          <h1 className="text-4xl font-medium tracking-[-0.05em] sm:text-5xl">
            Objects worth keeping.
          </h1>
          <p className="mt-5 max-w-xl text-sm leading-7 text-muted-foreground">
            Explore thoughtful pieces for everyday rituals, quiet corners, and
            meaningful gifts. Use filters to find exactly your kind of good.
          </p>
        </div>
        <Badge
          variant="outline"
          className="rounded-none px-3 py-2 text-[10px] font-normal"
        >
          {result.total} pieces
        </Badge>
      </header>

      <CatalogueResults result={result} basePath={`/${locale}/products`} />
    </main>
  );
}
