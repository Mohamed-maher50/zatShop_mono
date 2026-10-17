import { ArrowDown, ArrowUpRight } from "lucide-react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { HomeDiscovery } from "../components/home-discovery";

export function HomeView({ locale }: { locale: string }) {
  return (
    <main id="main">
      <section className="mx-auto max-w-[1360px] px-5 pt-5 sm:px-8 sm:pt-8 lg:px-12">
        <div className="grid overflow-hidden bg-muted lg:min-h-[580px] lg:grid-cols-[0.95fr_1.05fr]">
          <div className="flex flex-col justify-center px-7 py-12 sm:px-12 sm:py-16 lg:px-14">
            <p className="mb-7 flex items-center gap-2.5 text-[10px] font-medium uppercase tracking-[0.22em]">
              <span className="h-px w-7 bg-foreground" />
              The everyday edit
            </p>
            <h1 className="max-w-xl text-5xl font-medium leading-[1.07] tracking-[-0.065em] sm:text-6xl xl:text-[76px]">
              Less, but
              <br />a little <span className="font-serif italic">better.</span>
            </h1>
            <p className="mt-6 max-w-xs text-sm leading-7 text-muted-foreground">
              Thoughtfully chosen objects for your space, your rituals, and the
              people you love.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Button
                size="lg"
                className="h-12 rounded-none px-7 text-xs"
                asChild
              >
                <a href="#featured">
                  Shop the collection <ArrowUpRight className="ms-3 size-4" />
                </a>
              </Button>
              <Button
                variant="ghost"
                size="lg"
                asChild
                className="h-12 rounded-none text-xs"
              >
                <a href="#our-story">Meet zat.</a>
              </Button>
            </div>
            <div className="mt-12 flex items-center gap-3 text-[10px] tracking-wide text-muted-foreground">
              <span className="size-1.5 rounded-full bg-foreground" />
              Simple things. Lasting impressions.
            </div>
          </div>
          <div className="relative min-h-[330px] sm:min-h-[430px] lg:min-h-full">
            <Image
              src="/home/editorial-hero.webp"
              alt="A quiet living space with a sculptural side table, ceramic vase and natural light"
              fill
              preload
              sizes="(max-width: 1024px) 100vw, 650px"
              className="object-cover object-[72%_center] grayscale"
            />
            <div className="absolute inset-x-5 bottom-5 flex items-center justify-between border border-background/40 bg-background/90 px-4 py-3 backdrop-blur-sm">
              <div>
                <p className="text-[9px] uppercase tracking-[0.18em] text-muted-foreground">
                  Live with intention
                </p>
                <p className="mt-1 text-xs font-medium">
                  Objects that feel like home.
                </p>
              </div>
              <a
                href="#categories"
                aria-label="Explore home collections"
                className="flex size-8 items-center justify-center rounded-full border"
              >
                <ArrowUpRight className="size-4" />
              </a>
            </div>
          </div>
        </div>
        <div className="flex items-center justify-between border-b py-5 text-[9px] uppercase tracking-[0.13em] text-muted-foreground sm:text-[10px]">
          <span>Curated with care</span>
          <span className="hidden sm:inline">Designed for real life</span>
          <a href="#categories" className="flex items-center gap-2">
            Take a look around <ArrowDown className="size-3" />
          </a>
        </div>
      </section>

      <HomeDiscovery locale={locale} />
    </main>
  );
}
