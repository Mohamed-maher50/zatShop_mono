import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { categoryScenes, homeCategories } from "../data/home-products";

export function CategoryMosaic({ locale }: { locale: string }) {
  return (
    <section
      id="categories"
      aria-labelledby="categories-title"
      className="scroll-mt-36 py-14 sm:py-20"
    >
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-3 text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
            More than objects. A way to live.
          </p>
          <h2
            id="categories-title"
            className="text-3xl font-medium tracking-[-0.045em] sm:text-4xl"
          >
            Find your world.
          </h2>
        </div>
        <p className="max-w-xs text-xs leading-6 text-muted-foreground">
          Explore whole collections, styled for the spaces and moments that
          matter.
        </p>
      </div>
      <div className="grid gap-4 md:grid-cols-[1.1fr_1fr] md:grid-rows-[230px_230px]">
        {homeCategories.slice(0, 3).map((category, index) => (
          <Link
            href={`/${locale}${category.href}`}
            key={category.name}
            className={cn(
              "group relative block min-h-64 overflow-hidden bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring",
              index === 0 && "md:row-span-2",
            )}
          >
            <Image
              src={category.image}
              alt={category.description}
              fill
              sizes={
                index === 0
                  ? "(max-width: 768px) 100vw, 700px"
                  : "(max-width: 768px) 100vw, 600px"
              }
              className="object-cover transition-transform duration-700 group-hover:scale-105 motion-reduce:transition-none"
            />
            <div className="absolute inset-x-4 bottom-4 flex items-center justify-between gap-4 bg-background/95 p-5 sm:inset-x-5 sm:bottom-5">
              <div>
                <p className="mb-2 text-[9px] uppercase tracking-[0.2em] text-muted-foreground">
                  Collection / 0{index + 1}
                </p>
                <h3 className="text-2xl font-medium tracking-tight">
                  {category.name}
                </h3>
                <p className="mt-1.5 text-xs text-muted-foreground">
                  {category.description}
                </p>
              </div>
              <span className="flex size-10 shrink-0 items-center justify-center border">
                <ArrowUpRight className="size-4" />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}

export function CategoryPair({ locale }: { locale: string }) {
  return (
    <section
      aria-label="Discover more collections"
      className="grid gap-5 py-8 md:grid-cols-2"
    >
      {[
        {
          title: "A space with soul.",
          label: "The decor collection",
          image: categoryScenes.decor,
          href: "/categories/decor",
          text: "Layers of texture. A considered corner.",
        },
        {
          title: "A story in every detail.",
          label: "The antique collection",
          image: categoryScenes.antique,
          href: "/categories/antique",
          text: "Old-world character, a fresh perspective.",
        },
      ].map((item) => (
        <Link key={item.href} href={`/${locale}${item.href}`} className="group">
          <Card className="gap-0 overflow-hidden rounded-none border-0 py-0 shadow-none">
            <div className="relative aspect-[1.65/1] overflow-hidden bg-muted">
              <Image
                src={item.image}
                alt={item.text}
                fill
                sizes="(max-width: 768px) 100vw, 650px"
                className="object-cover transition-transform duration-700 group-hover:scale-105 motion-reduce:transition-none"
              />
            </div>
            <div className="flex items-end justify-between gap-4 bg-muted px-6 py-7 sm:px-8">
              <div>
                <p className="text-[9px] uppercase tracking-[0.2em] text-muted-foreground">
                  {item.label}
                </p>
                <h2 className="mt-3 text-2xl font-medium tracking-tight sm:text-3xl">
                  {item.title}
                </h2>
                <p className="mt-2 text-xs text-muted-foreground">
                  {item.text}
                </p>
              </div>
              <ArrowUpRight className="size-5 shrink-0" />
            </div>
          </Card>
        </Link>
      ))}
    </section>
  );
}

export function CategoryStrip({ locale }: { locale: string }) {
  return (
    <section
      aria-labelledby="browse-again-title"
      className="my-10 border-y bg-muted/50 px-5 py-10 sm:px-9"
    >
      <div className="mb-8 text-center">
        <p className="mb-2 text-[9px] uppercase tracking-[0.22em] text-muted-foreground">
          There’s more to discover
        </p>
        <h2
          id="browse-again-title"
          className="text-2xl font-medium tracking-tight"
        >
          A different mood. A new collection.
        </h2>
      </div>
      <div className="flex flex-wrap justify-center gap-x-5 gap-y-8 sm:gap-x-12">
        {homeCategories.map((category) => (
          <Link
            href={`/${locale}${category.href}`}
            key={category.name}
            className="group w-24 text-center sm:w-32"
          >
            <div className="relative aspect-square overflow-hidden rounded-full bg-secondary">
              <Image
                src={category.image}
                alt={category.description}
                fill
                sizes="128px"
                className="object-cover transition-transform duration-500 group-hover:scale-110 motion-reduce:transition-none"
              />
            </div>
            <h3 className="mt-4 text-xs font-medium">{category.name}</h3>
            <p className="mt-1 text-[9px] uppercase tracking-widest text-muted-foreground">
              Explore <span aria-hidden="true">↗</span>
            </p>
          </Link>
        ))}
      </div>
    </section>
  );
}

export function MugsFeature({ locale }: { locale: string }) {
  return (
    <section
      aria-labelledby="mugs-feature-title"
      className="my-8 grid overflow-hidden bg-primary text-primary-foreground md:grid-cols-[1.2fr_1fr]"
    >
      <div className="relative min-h-72 md:min-h-[430px]">
        <Image
          src={categoryScenes.mugs}
          alt="A complete coffee corner with shelves of ceramic mugs, coffee pot and linen"
          fill
          sizes="(max-width: 768px) 100vw, 750px"
          className="object-cover"
        />
      </div>
      <div className="flex flex-col justify-center px-8 py-12 lg:px-14">
        <p className="mb-5 text-[10px] uppercase tracking-[0.22em] text-primary-foreground/60">
          The coffee corner
        </p>
        <h2
          id="mugs-feature-title"
          className="text-4xl font-medium leading-[1.1] tracking-[-0.05em] lg:text-5xl"
        >
          Good mornings
          <br />
          start <span className="font-serif italic">here.</span>
        </h2>
        <p className="mt-5 max-w-xs text-sm leading-7 text-primary-foreground/65">
          A shelf full of favourites. A moment all your own. Find the mug that
          feels like you.
        </p>
        <Button
          asChild
          variant="secondary"
          className="mt-8 h-11 w-fit rounded-none px-6 text-xs"
        >
          <Link href={`/${locale}/categories/mugs`}>
            Explore the mugs collection <ArrowUpRight className="ms-3 size-4" />
          </Link>
        </Button>
      </div>
    </section>
  );
}
