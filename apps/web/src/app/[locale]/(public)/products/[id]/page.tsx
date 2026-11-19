import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { ProductDetailSkeleton, ProductDetailView } from "@/features/products";
import { getProductById, RelatedProducts } from "@/features/products/server";

export const metadata: Metadata = {
  title: "Product details | zat.",
};

interface ProductPageProps {
  params: Promise<{ id: string }>;
}

async function ProductContent({ params }: ProductPageProps) {
  const { id } = await params;
  const product = await getProductById(id);
  if (!product) notFound();

  const categoryId =
    typeof product.category === "string"
      ? product.category
      : product.category._id;

  return (
    <ProductDetailView
      product={product}
      productId={id}
      relatedProducts={
        categoryId ? (
          <Suspense
            fallback={
              <section
                className="mt-20 border-t pt-8 sm:mt-28"
                aria-busy="true"
              >
                <div className="h-8 w-48 animate-pulse bg-muted" />
                <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-4">
                  {Array.from({ length: 4 }, (_, index) => (
                    <div
                      key={index}
                      className="aspect-square animate-pulse bg-product-bg dark:bg-muted"
                    />
                  ))}
                </div>
              </section>
            }
          >
            <RelatedProducts categoryId={categoryId} currentProductId={id} />
          </Suspense>
        ) : null
      }
    />
  );
}

export default function ProductPage({ params }: ProductPageProps) {
  return (
    <Suspense fallback={<ProductDetailSkeleton />}>
      <ProductContent params={params} />
    </Suspense>
  );
}
