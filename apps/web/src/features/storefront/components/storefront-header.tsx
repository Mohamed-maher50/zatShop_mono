import { Search, UserRound } from "lucide-react";
import Form from "next/form";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CartButton } from "@/features/cart";
import { FavoritesButton } from "@/features/favorites";

export function StorefrontHeader({ locale }: { locale: string }) {
  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-50 focus:bg-background focus:p-4"
      >
        Skip to content
      </a>
      <div className="flex min-h-8 items-center justify-center gap-3 bg-primary px-4 py-2 text-center text-[9px] tracking-[0.12em] text-primary-foreground sm:text-[10px]">
        EVERYDAY OBJECTS. A LITTLE MORE MEANING.
        <span className="hidden opacity-40 sm:inline">/</span>
        <Link
          href={`/${locale}/categories`}
          className="hidden underline underline-offset-4 sm:inline"
        >
          Discover the collections
        </Link>
      </div>
      <header className="sticky top-0 z-30 border-b bg-background/95 backdrop-blur-md">
        <div className="mx-auto flex h-20 max-w-[1360px] items-center justify-between gap-5 px-5 sm:px-8 lg:px-12">
          <Link
            href={`/${locale}`}
            aria-label="Zat home"
            className="text-4xl font-semibold tracking-[-0.1em]"
          >
            zat<span className="text-muted-foreground">.</span>
          </Link>
          <nav
            aria-label="Main navigation"
            className="hidden items-center gap-6 text-xs md:flex"
          >
            <Link
              href={`/${locale}/products`}
              className="hover:text-muted-foreground"
            >
              Shop all
            </Link>
            <Link
              href={`/${locale}/categories`}
              className="hover:text-muted-foreground"
            >
              Categories
            </Link>
            <Link
              href={`/${locale}/#new-arrivals`}
              className="hover:text-muted-foreground"
            >
              New arrivals
            </Link>
            <Link
              href={`/${locale}/about`}
              className="hover:text-muted-foreground"
            >
              Our story
            </Link>
          </nav>
          <div className="flex items-center gap-3 lg:gap-5">
            <Form
              role="search"
              action={`/${locale}/search`}
              className="hidden items-center border-b lg:flex"
            >
              <label htmlFor="site-search" className="sr-only">
                Search the collection
              </label>
              <Input
                id="site-search"
                name="q"
                type="search"
                placeholder="Find something good…"
                maxLength={160}
                className="h-9 w-44 rounded-none border-0 px-0 text-xs shadow-none focus-visible:ring-0"
              />
              <Button
                type="submit"
                variant="ghost"
                size="icon-sm"
                aria-label="Search products"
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
              <Link href={`/${locale}/search`} aria-label="Search products">
                <Search className="size-4" />
              </Link>
            </Button>
            <FavoritesButton locale={locale} />
            <Button asChild variant="ghost" size="icon-sm">
              <Link href={`/${locale}/profile`} aria-label="Your profile">
                <UserRound className="size-4" />
              </Link>
            </Button>
            <CartButton />
          </div>
        </div>
        <nav
          aria-label="Mobile navigation"
          className="flex items-center justify-center gap-6 border-t px-4 py-3 text-[10px] md:hidden"
        >
          <Link href={`/${locale}/products`}>Shop all</Link>
          <Link href={`/${locale}/categories`}>Categories</Link>
          <Link href={`/${locale}/#new-arrivals`}>New arrivals</Link>
          <Link href={`/${locale}/about`}>Our story</Link>
        </nav>
      </header>
    </>
  );
}
