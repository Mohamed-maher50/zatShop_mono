import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { cache } from "react";

import { ProductDetailSkeleton, ProductDetailView } from "@/features/products";
import { getProductById, RelatedProducts } from "@/features/products/server";
import { getLocalizedAlternates, getProductStructuredData } from "@/app/seo";
import { getSiteOrigin } from "@/app/site-origin";

const getProduct = cache(getProductById);

interface ProductPageProps {
  params: Promise<{ id: string; locale: string }>;
}

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { id, locale } = await params;
  const product = await getProduct(id);
  if (!product) notFound();

  const url = `${getSiteOrigin()}/${locale}/products/${id}`;
  const description = product.description.trim().slice(0, 160);

  return {
    title: `${product.title} | zat.`,
    description,
    alternates: getLocalizedAlternates(
      `/products/${id}`,
      locale,
      getSiteOrigin(),
    ),
    openGraph: {
      title: product.title,
      description,
      url,
      locale,
      siteName: "zat.",
      type: "website",
      images: [product.imageCover.url],
    },
    twitter: {
      card: "summary_large_image",
      title: product.title,
      description,
      images: [product.imageCover.url],
    },
  };
}

async function ProductContent({ params }: ProductPageProps) {
  const { id, locale } = await params;
  const product = await getProduct(id);
  if (!product) notFound();

  const categoryId = product.category._id;
  const structuredData = getProductStructuredData(
    product,
    `${getSiteOrigin()}/${locale}/products/${id}`,
  );

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
        }}
      />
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
    </>
  );
}

export default function ProductPage({ params }: ProductPageProps) {
  return (
    <Suspense fallback={<ProductDetailSkeleton />}>
      <ProductContent params={params} />
    </Suspense>
  );
}
