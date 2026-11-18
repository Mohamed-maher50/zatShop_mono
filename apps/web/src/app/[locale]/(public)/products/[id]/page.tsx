import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { ProductDetailView, ProductRecommendations } from "@/features/products";
import {
  getProduct,
  getProductRecommendations,
} from "@/features/products/server";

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
  const product = await getProduct(id, locale);

  if (!product) notFound();

  const { recommendedProducts, subcategoryProducts } =
    await getProductRecommendations({
      categorySlug: product.category?.slug,
      locale,
      productId: product.id,
      subcategoryIds: product.subcategories.map(
        (subcategory) => subcategory.id,
      ),
    });

  return (
    <ProductDetailView product={product}>
      <ProductRecommendations
        products={subcategoryProducts}
        variant="subcategory"
      />
      <ProductRecommendations products={recommendedProducts} />
    </ProductDetailView>
  );
}
