import type { ReactNode } from "react";
import { getTranslations } from "next-intl/server";

import { PageBreadcrumb, PageContainer, PageTitle } from "@/components";

import { ProductImageGallery } from "../components/product-image-gallery";
import { ProductPurchasePanel } from "../components/product-purchase-panel";
import type { ProductDetail } from "../types/product-detail.types";

export async function ProductDetailView({
  children,
  product,
}: {
  children?: ReactNode;
  product: ProductDetail;
}) {
  const t = await getTranslations("productDetail");
  const categoryLabel = product.category?.name ?? t("collection");
  const makerLabel = product.brand?.name ?? categoryLabel;
  const displayAmount = product.priceAfterDiscount ?? product.price;

  return (
    <PageContainer className="pb-20">
      <PageBreadcrumb
        label={t("breadcrumb")}
        items={[
          { label: t("shop"), href: "/products" },
          { label: categoryLabel },
          { label: product.title },
        ]}
      />

      <section className="grid gap-10 border-t py-8 lg:grid-cols-[minmax(0,1.65fr)_minmax(320px,0.75fr)] lg:gap-14 lg:py-12">
        <ProductImageGallery
          images={product.images}
          productTitle={product.title}
        />

        <aside className="self-start lg:sticky lg:top-32">
          <p className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
            {makerLabel} / {categoryLabel}
          </p>
          <PageTitle className="mt-3 max-w-md text-4xl sm:text-5xl">
            {product.title}
          </PageTitle>

          <div className="mt-6 flex items-baseline gap-3">
            <p className="text-lg font-medium">{product.formattedPrice}</p>
            {product.formattedOriginalPrice && (
              <p className="text-sm text-muted-foreground line-through">
                {product.formattedOriginalPrice}
              </p>
            )}
          </div>
          <p className="mt-7 text-sm leading-7 text-muted-foreground">
            {product.description}
          </p>

          <ProductPurchasePanel
            id={product.id}
            title={product.title}
            imageSrc={product.imageCover}
            amount={displayAmount}
            formattedPrice={product.formattedPrice}
            stock={product.stock}
          />

          <dl className="mt-8 divide-y border-y text-xs">
            <div className="flex items-center justify-between gap-4 py-5">
              <dt>{t("availability")}</dt>
              <dd className="text-muted-foreground">
                {product.stock > 0
                  ? t("inStock", { count: product.stock })
                  : t("outOfStock")}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-4 py-5">
              <dt>{t("delivery")}</dt>
              <dd className="text-muted-foreground">
                {product.freeShipping
                  ? t("freeShipping")
                  : t("shippingAtCheckout")}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-4 py-5">
              <dt>{t("reviews")}</dt>
              <dd className="text-muted-foreground">
                {product.reviewCount > 0
                  ? t("rating", {
                      rating: product.rating,
                      count: product.reviewCount,
                    })
                  : t("noReviews")}
              </dd>
            </div>
          </dl>
        </aside>
      </section>
      {children}
    </PageContainer>
  );
}
