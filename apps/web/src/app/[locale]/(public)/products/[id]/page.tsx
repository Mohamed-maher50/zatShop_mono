import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { ProductDetailView } from "@/features/products";
import { getProductDetailPageData } from "@/features/products/server";

export const metadata: Metadata = {
  title: "Product details | zat.",
  description: "Explore product details, availability and related pieces.",
};

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ id: string; locale: string }>;
}) {
  const { id, locale } = await params;
  const data = await getProductDetailPageData(id, locale);

  if (!data) notFound();

  return <ProductDetailView {...data} />;
}
