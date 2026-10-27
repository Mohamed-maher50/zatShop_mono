"use client";

import { ArrowUpRight, Heart } from "lucide-react";
import Link from "next/link";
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
import { catalogProducts, ProductCard } from "@/features/products";
import { useShopping } from "@/features/shopping";

export function FavoritesView({ locale }: { locale: string }) {
  const { favorites, ready } = useShopping();
  const saved = catalogProducts.filter((product) =>
    favorites.includes(product.id),
  );
  return (
    <PageContainer className="min-h-[65vh] pb-20">
      <PageBreadcrumb
        label="Breadcrumb"
        items={[{ label: "Home", href: `/${locale}` }, { label: "Favorites" }]}
      />
      <PageHeader className="border-b pb-9 sm:pb-9">
        <div>
          <Eyebrow>Keep the good things close</Eyebrow>
          <PageTitle>Your favorites.</PageTitle>
          <PageDescription className="leading-normal">
            A little collection of things you love, saved in this browser.
          </PageDescription>
        </div>
        <p className="text-xs text-muted-foreground" aria-live="polite">
          {ready
            ? `${saved.length} saved ${saved.length === 1 ? "piece" : "pieces"}`
            : "Loading favorites…"}
        </p>
      </PageHeader>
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
          <SectionTitle variant="compact" className="text-2xl">
            Good things are worth saving.
          </SectionTitle>
          <Paragraph muted className="mt-4 max-w-sm">
            Tap the heart on any product to add it here. Your next favourite is
            waiting to be found.
          </Paragraph>
          <Button asChild className="mt-7 h-11 rounded-none px-6 text-xs">
            <Link href={`/${locale}/search`}>
              Explore the collection <ArrowUpRight className="size-4" />
            </Link>
          </Button>
        </div>
      )}
      <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t pt-6">
        <Paragraph size="small" muted className="max-w-md">
          Change your mind? Tap a filled heart to remove a piece. Add your
          favourites to your bag whenever you’re ready.
        </Paragraph>
        <Button asChild variant="link" className="px-0 text-xs">
          <Link href={`/${locale}/categories`}>
            Discover more collections <ArrowUpRight className="size-4" />
          </Link>
        </Button>
      </div>
    </PageContainer>
  );
}
