"use client";

import { ArrowUpRight, Heart } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { catalogProducts, ProductCard } from "@/features/products";
import { useShopping } from "@/features/shopping";

export function FavoritesView({ locale }: { locale: string }) {
  const { favorites, ready } = useShopping();
  const saved = catalogProducts.filter((product) =>
    favorites.includes(product.id),
  );
  return (
    <main
      id="main"
      className="mx-auto min-h-[65vh] max-w-[1360px] px-5 pb-20 sm:px-8 lg:px-12"
    >
      <nav
        aria-label="Breadcrumb"
        className="py-6 text-xs text-muted-foreground"
      >
        <Link href={`/${locale}`} className="hover:underline">
          Home
        </Link>
        <span className="mx-3" aria-hidden="true">
          /
        </span>
        <span aria-current="page">Favorites</span>
      </nav>
      <div className="flex flex-wrap items-end justify-between gap-5 border-b pb-9 pt-5">
        <div>
          <p className="mb-4 text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
            Keep the good things close
          </p>
          <h1 className="text-4xl font-medium tracking-[-0.05em] sm:text-5xl">
            Your favorites.
          </h1>
          <p className="mt-5 text-sm text-muted-foreground">
            A little collection of things you love, saved in this browser.
          </p>
        </div>
        <p className="text-xs text-muted-foreground" aria-live="polite">
          {ready
            ? `${saved.length} saved ${saved.length === 1 ? "piece" : "pieces"}`
            : "Loading favorites…"}
        </p>
      </div>
      {!ready ? (
        <p role="status" className="py-16 text-sm text-muted-foreground">
          Loading your saved pieces…
        </p>
      ) : saved.length > 0 ? (
        <div className="grid grid-cols-2 gap-x-4 gap-y-10 pt-9 md:grid-cols-3 md:gap-x-6 xl:grid-cols-4">
          {saved.map((product) => (
            <ProductCard key={product.id} {...product} />
          ))}
        </div>
      ) : (
        <div className="my-10 flex flex-col items-center border bg-muted/40 px-6 py-16 text-center">
          <Heart className="mb-6 size-10" strokeWidth={1} />
          <h2 className="text-2xl font-medium tracking-tight">
            Good things are worth saving.
          </h2>
          <p className="mt-4 max-w-sm text-sm leading-7 text-muted-foreground">
            Tap the heart on any product to add it here. Your next favourite is
            waiting to be found.
          </p>
          <Button asChild className="mt-7 h-11 rounded-none px-6 text-xs">
            <Link href={`/${locale}/search`}>
              Explore the collection <ArrowUpRight className="size-4" />
            </Link>
          </Button>
        </div>
      )}
      <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t pt-6">
        <p className="max-w-md text-xs leading-6 text-muted-foreground">
          Change your mind? Tap a filled heart to remove a piece. Add your
          favourites to your bag whenever you’re ready.
        </p>
        <Button asChild variant="link" className="px-0 text-xs">
          <Link href={`/${locale}/categories`}>
            Discover more collections <ArrowUpRight className="size-4" />
          </Link>
        </Button>
      </div>
    </main>
  );
}
