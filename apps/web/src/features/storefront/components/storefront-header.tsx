import { ContentContainer } from "@/components";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CartButton } from "@/features/cart";
import { FavoritesButton } from "@/features/favorites";
import { getPathname, Link } from "@/lib/navigation";
import { Search } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";
import Form from "next/form";
import { StorefrontAccountMenu } from "./storefront-account-menu";

export async function StorefrontHeader() {
  const t = await getTranslations("storefront");
  const locale = await getLocale();

  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-background focus:p-4 focus:text-foreground focus:outline-2 focus:outline-offset-4"
      >
        {t("skipToContent")}
      </a>
      <header className="sticky top-0 z-30 border-b bg-background/95 backdrop-blur-md">
        <ContentContainer className="grid grid-cols-[1fr_auto] items-center gap-x-6 gap-y-5 py-5 lg:min-h-24 lg:grid-cols-[minmax(0,1fr)_minmax(0,20rem)_auto] lg:gap-x-6 lg:py-6">
          <Link
            href="/"
            aria-label={t("homeAriaLabel")}
            className="inline-flex min-h-11 w-fit shrink-0 items-center rounded-md pe-2 text-4xl font-semibold tracking-[-0.1em] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-foreground"
          >
            <span dir="ltr">
              zat<span className="text-muted-foreground">.</span>
            </span>
          </Link>
          <Form
            role="search"
            action={getPathname({ href: "/search", locale })}
            className="relative col-span-2 row-start-2 w-full min-w-0 lg:col-span-1 lg:col-start-2 lg:row-start-1"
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
              className="h-12 rounded-full border-transparent bg-muted/50 ps-5 pe-14 shadow-none transition-colors hover:bg-muted focus-visible:border-input focus-visible:bg-background"
            />
            <Button
              type="submit"
              variant="ghost"
              size="icon"
              className="absolute end-0.5 top-0.5 size-11 rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
              aria-label={t("searchProducts")}
              title={t("searchProducts")}
            >
              <Search aria-hidden="true" />
            </Button>
          </Form>
          <div className="col-start-2 row-start-1 flex items-center justify-end gap-2 sm:gap-4 lg:col-start-3 [&>a]:min-h-11 [&>a]:min-w-11 [&>button]:min-h-11 [&>button]:min-w-11 [&>a]:rounded-full [&>button]:rounded-full [&>[data-slot=sheet-trigger]>span:not([aria-live])]:hidden">
            <FavoritesButton />
            <CartButton />
            <StorefrontAccountMenu />
          </div>
        </ContentContainer>
      </header>
    </>
  );
}
