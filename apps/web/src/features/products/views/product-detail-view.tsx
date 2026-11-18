import Image from "next/image";
import { getTranslations } from "next-intl/server";

import {
  PageBreadcrumb,
  PageContainer,
  PageTitle,
  SectionTitle,
} from "@/components";
import { Link } from "@/lib/navigation";

import { ProductCard } from "../components/product-card";
import { ProductPurchasePanel } from "../components/product-purchase-panel";
import type { ProductDetailPageData } from "../types/product-detail.types";

export async function ProductDetailView({
  product,
  relatedProducts,
}: ProductDetailPageData) {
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
        <div className="grid gap-3 sm:grid-cols-2">
          {product.images.map((image, index) => (
            <div
              key={`${image.url}-${index}`}
              className={
                index === 0
                  ? "relative min-h-80 overflow-hidden bg-product-bg sm:col-span-2 sm:min-h-[48rem]"
                  : "relative min-h-80 overflow-hidden bg-product-bg sm:min-h-[28rem]"
              }
            >
              <Image
                src={image.url}
                alt={image.alt}
                fill
                priority={index === 0}
                sizes={
                  index === 0
                    ? "(max-width: 1024px) 100vw, 60vw"
                    : "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 30vw"
                }
                className="object-contain p-6 sm:p-10"
              />
            </div>
          ))}
        </div>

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

      {relatedProducts.length > 0 && (
        <section className="border-t py-16 sm:py-24">
          <div className="mb-8 flex items-end justify-between gap-6">
            <div>
              <p className="mb-3 text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
                {t("continueExploring")}
              </p>
              <SectionTitle>{t("youMayAlsoLike")}</SectionTitle>
            </div>
            <Link
              href="/products"
              className="border-b border-foreground pb-1 text-xs"
            >
              {t("viewAll")}
            </Link>
          </div>
          <div className="grid gap-x-4 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {relatedProducts.map((relatedProduct) => (
              <ProductCard key={relatedProduct.id} {...relatedProduct} />
            ))}
          </div>
        </section>
      )}
    </PageContainer>
  );
}
