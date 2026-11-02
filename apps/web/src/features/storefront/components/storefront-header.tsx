import { Search, UserRound } from "lucide-react";
import Form from "next/form";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { ContentContainer } from "@/components";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CartButton } from "@/features/cart";
import { FavoritesButton } from "@/features/favorites";
import { StorefrontLogout } from "./storefront-logout";

export async function StorefrontHeader({ locale }: { locale: string }) {
  const t = await getTranslations("storefront");
  const alternateLocale = locale === "ar" ? "en" : "ar";

  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-50 focus:bg-background focus:p-4"
      >
        {t("skipToContent")}
      </a>
      <div className="flex min-h-8 items-center justify-center gap-3 bg-primary px-4 py-2 text-center text-[9px] tracking-[0.12em] text-primary-foreground sm:text-[10px]">
        {t("announcement")}
        <span className="hidden opacity-40 sm:inline">/</span>
        <Link
          href={`/${locale}/categories`}
          className="hidden underline underline-offset-4 sm:inline"
        >
          {t("discoverCollections")}
        </Link>
      </div>
      <header className="sticky top-0 z-30 border-b bg-background/95 backdrop-blur-md">
        <ContentContainer className="flex h-20 items-center justify-between gap-5">
          <Link
            href={`/${locale}`}
            aria-label={t("homeAriaLabel")}
            className="text-4xl font-semibold tracking-[-0.1em]"
          >
            zat<span className="text-muted-foreground">.</span>
          </Link>
          <nav
            aria-label={t("mainNavigation")}
            className="hidden items-center gap-6 text-xs md:flex"
          >
            <Link
              href={`/${locale}/products`}
              className="hover:text-muted-foreground"
            >
              {t("shopAll")}
            </Link>
            <Link
              href={`/${locale}/categories`}
              className="hover:text-muted-foreground"
            >
              {t("categories")}
            </Link>
            <Link
              href={`/${locale}/#new-arrivals`}
              className="hover:text-muted-foreground"
            >
              {t("newArrivals")}
            </Link>
            <Link
              href={`/${locale}/about`}
              className="hover:text-muted-foreground"
            >
              {t("ourStory")}
            </Link>
          </nav>
          <div className="flex items-center gap-3 lg:gap-5">
            <Form
              role="search"
              action={`/${locale}/search`}
              className="hidden items-center border-b lg:flex"
            >
              <label htmlFor="site-search" className="sr-only">
                {t("searchLabel")}
              </label>
              <Input
                id="site-search"
                name="q"
                type="search"
                placeholder={t("searchPlaceholder")}
                maxLength={160}
                className="h-9 w-44 rounded-none border-0 px-0 text-xs shadow-none focus-visible:ring-0"
              />
              <Button
                type="submit"
                variant="ghost"
                size="icon-sm"
                aria-label={t("searchProducts")}
              >
                <Search className="size-4" />
              </Button>
            </Form>
            <Button
              variant="ghost"
              size="icon-sm"
              asChild
              className="lg:hidden"
            >
              <Link href={`/${locale}/search`} aria-label={t("searchProducts")}>
                <Search className="size-4" />
              </Link>
            </Button>
            <Button asChild size="sm" variant="ghost">
              <Link href={`/${alternateLocale}`}>{t("language")}</Link>
            </Button>
            <FavoritesButton locale={locale} />
            <Button asChild variant="ghost" size="icon-sm">
              <Link href={`/${locale}/profile`} aria-label={t("yourProfile")}>
                <UserRound className="size-4" />
              </Link>
            </Button>
            <StorefrontLogout locale={locale} />
            <CartButton />
          </div>
        </ContentContainer>
        <nav
          aria-label={t("mobileNavigation")}
          className="flex items-center justify-center gap-6 border-t px-4 py-3 text-[10px] md:hidden"
        >
          <Link href={`/${locale}/products`}>{t("shopAll")}</Link>
          <Link href={`/${locale}/categories`}>{t("categories")}</Link>
          <Link href={`/${locale}/#new-arrivals`}>{t("newArrivals")}</Link>
          <Link href={`/${locale}/about`}>{t("ourStory")}</Link>
        </nav>
      </header>
    </>
  );
}
