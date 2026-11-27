import type { ReactNode } from "react";
import { getLocale, getTranslations } from "next-intl/server";

import { PageBreadcrumb, PageContainer } from "@/components";
import { ProductReviews } from "@/features/reviews";

import { ProductGallery } from "../components/product-gallery";
import { ProductPurchaseActions } from "../components/product-purchase-actions";
import { ProductRating } from "../components/product-rating";
import type { Product } from "../types/product.types";

interface ProductDetailViewProps {
  product: Product;
  productId: string;
  relatedProducts: ReactNode;
}

export async function ProductDetailView({
  product,
  productId,
  relatedProducts,
}: ProductDetailViewProps) {
  const [t, cardT, locale] = await Promise.all([
    getTranslations("productDetails"),
    getTranslations("productCard"),
    getLocale(),
  ]);
  const categoryName = product.category.name;
  const brandName =
    product.brand && typeof product.brand !== "string"
      ? product.brand.name
      : undefined;
  const images = [
    { url: product.imageCover.url, alt: product.title },
    ...(product.images ?? []),
  ].filter(
    (image, index, list) =>
      list.findIndex((candidate) => candidate.url === image.url) === index,
  );
  const price = product.priceAfterDiscount ?? product.price;
  const formatter = new Intl.NumberFormat(locale === "ar" ? "ar-EG" : "en-EG", {
    style: "currency",
    currency: "EGP",
  });

  return (
    <PageContainer className="pb-20 sm:pb-28">
      <PageBreadcrumb
        label={t("breadcrumb")}
        items={[
          { label: t("home"), href: "/" },
          { label: t("products"), href: "/products" },
          { label: product.title },
        ]}
      />

      <article className="grid gap-10 border-t pt-8 sm:pt-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-16 xl:gap-24">
        <ProductGallery title={product.title} images={images} />

        <div className="flex flex-col lg:pt-3">
          <div className="mb-5 flex flex-wrap items-center gap-3 text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
            {categoryName && <span>{categoryName}</span>}
            {categoryName && brandName && <span aria-hidden="true">·</span>}
            {brandName && <span>{brandName}</span>}
          </div>
          <h1 className="max-w-xl text-3xl font-medium leading-tight tracking-tight sm:text-4xl lg:text-[2.75rem]">
            {product.title}
          </h1>
          {product.ratingsAverage && product.ratingsAverage > 0 ? (
            <div className="mt-5">
              <ProductRating
                rating={product.ratingsAverage}
                reviewCount={product.ratingsQuantity ?? 0}
                ariaLabel={cardT("rating", {
                  rating: product.ratingsAverage,
                  count: product.ratingsQuantity ?? 0,
                })}
              />
            </div>
          ) : null}

          <div className="mt-8 flex flex-wrap items-baseline gap-3 border-b pb-7">
            <p className="text-2xl font-medium tracking-tight">
              {formatter.format(price)}
            </p>
            {product.priceAfterDiscount != null && (
              <p className="text-sm text-muted-foreground line-through">
                {formatter.format(product.price)}
              </p>
            )}
          </div>

          <p className="mt-7 text-xs text-muted-foreground">
            {product.stock > 0 ? t("inStock") : t("outOfStock")}
          </p>
          <div className="mt-5">
            <ProductPurchaseActions
              id={productId}
              title={product.title}
              imageSrc={product.imageCover.url}
              price={price}
              stock={product.stock}
            />
          </div>
          {product.isFreeShipping && (
            <p className="mt-6 border-t pt-5 text-xs text-muted-foreground">
              {t("freeShipping")}
            </p>
          )}
        </div>
      </article>

      <section
        aria-labelledby="product-description"
        className="mt-16 max-w-3xl border-t pt-8 sm:mt-24"
      >
        <h2
          id="product-description"
          className="text-xs font-medium uppercase tracking-[0.18em]"
        >
          {t("description")}
        </h2>
        <p className="mt-5 whitespace-pre-line text-sm leading-8 text-muted-foreground">
          {product.description}
        </p>
      </section>

      <ProductReviews productId={productId} />

      {relatedProducts}
    </PageContainer>
  );
}
