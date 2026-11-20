"use client";

import { ArrowUpRight, Heart } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/lib/navigation";
import {
  Eyebrow,
  PageBreadcrumb,
  PageContainer,
  PageDescription,
  PageHeader,
  PageTitle,
  Paragraph,
  SectionTitle,
} from "@/components";
import { Button } from "@/components/ui/button";
import { ProductCard } from "@/features/products";
import { useWishlist } from "@/features/wishlist";
import { FavoritesSkeleton } from "../components/favorites-skeleton";

export function FavoritesView() {
  const t = useTranslations("favoritesPage");
  const { isLoading, products, query } = useWishlist();
  const locale = useLocale();
  const priceFormatter = new Intl.NumberFormat(
    locale === "ar" ? "ar-EG" : "en-EG",
    { currency: "EGP", style: "currency" },
  );
  const savedCount = products.length;
  return (
    <PageContainer className="min-h-[65vh] pb-20">
      <PageBreadcrumb
        label={t("breadcrumb")}
        items={[{ label: t("home"), href: "/" }, { label: t("title") }]}
      />
      <PageHeader className="border-b pb-9 sm:pb-9">
        <div>
          <Eyebrow>{t("eyebrow")}</Eyebrow>
          <PageTitle>{t("title")}</PageTitle>
          <PageDescription className="leading-normal">
            {t("accountDescription")}
          </PageDescription>
        </div>
        <p className="text-xs text-muted-foreground" aria-live="polite">
          {isLoading
            ? t("loadingCount")
            : query.isError
              ? t("loadError")
              : t("savedCount", { count: savedCount })}
        </p>
      </PageHeader>
      {isLoading ? (
        <FavoritesSkeleton label={t("loading")} />
      ) : query.isError ? (
        <div className="flex flex-col items-start gap-4 py-16">
          <p role="alert" className="text-sm text-destructive">
            {t("loadError")}
          </p>
          <Button variant="outline" onClick={() => query.refetch()}>
            {t("retry")}
          </Button>
        </div>
      ) : savedCount > 0 ? (
        <div className="grid grid-cols-2 gap-x-4 gap-y-10 pt-9 md:grid-cols-3 md:gap-x-6 xl:grid-cols-4">
          {products.map((product) => {
            const productId = product._id;
            if (!productId) return null;
            const price = product.priceAfterDiscount ?? product.price;
            return (
              <ProductCard
                key={productId}
                id={productId}
                href={`/products/${productId}`}
                imageSrc={product.imageCover.url}
                imageAlt={product.title}
                name={product.title}
                amount={price}
                price={priceFormatter.format(price)}
                rating={product.ratingsAverage ?? 0}
                reviewCount={product.ratingsQuantity ?? 0}
              />
            );
          })}
        </div>
      ) : (
        <div className="my-10 flex flex-col items-center border bg-muted/40 px-6 py-16 text-center">
          <Heart className="mb-6 size-10" strokeWidth={1} />
          <SectionTitle variant="compact" className="text-2xl">
            {t("emptyTitle")}
          </SectionTitle>
          <Paragraph muted className="mt-4 max-w-sm">
            {t("emptyDescription")}
          </Paragraph>
          <Button asChild className="mt-7 h-11 rounded-none px-6 text-xs">
            <Link href="/search">
              {t("explore")} <ArrowUpRight className="size-4" />
            </Link>
          </Button>
        </div>
      )}
      <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t pt-6">
        <Paragraph size="small" muted className="max-w-md">
          {t("footerDescription")}
        </Paragraph>
        <Button asChild variant="link" className="px-0 text-xs">
          <Link href="/categories">
            {t("discover")} <ArrowUpRight className="size-4" />
          </Link>
        </Button>
      </div>
    </PageContainer>
  );
}
