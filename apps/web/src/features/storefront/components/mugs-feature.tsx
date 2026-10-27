import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { Button } from "@/components/ui/button";

import { categoryScenes } from "../data/home-products";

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
