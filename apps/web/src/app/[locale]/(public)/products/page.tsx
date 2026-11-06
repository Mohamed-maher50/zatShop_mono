import type { Metadata } from "next";

import { ProductsView } from "@/features/products";
import type { CatalogueSearchParams } from "@/features/products";
import { searchProducts } from "@/features/products/server";

export const metadata: Metadata = {
  title: "Shop all products | zat.",
  description:
    "Browse the complete zat. collection of home decor, mugs, antiques, self-care essentials and thoughtful gifts.",
};

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<CatalogueSearchParams>;
}) {
  const query = await searchParams;

  return <ProductsView result={searchProducts(query)} />;
}
