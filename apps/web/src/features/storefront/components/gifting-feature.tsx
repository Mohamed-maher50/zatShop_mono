import { ArrowUpRight } from "lucide-react";
import Image from "next/image";

import { Button } from "@/components/ui/button";

import { categoryScenes } from "../data/home-products";

export function GiftingFeature() {
  return (
    <section
      id="gifting"
      aria-labelledby="ritual-category-title"
      className="my-8 grid scroll-mt-36 overflow-hidden border md:grid-cols-[0.8fr_1.2fr]"
    >
      <div className="flex flex-col justify-center bg-muted px-8 py-12 sm:px-12">
        <p className="mb-5 text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
          Give a moment, not just a thing
        </p>
        <h2
          id="ritual-category-title"
          className="text-4xl font-medium leading-tight tracking-[-0.05em]"
        >
          A little care.
          <br />A lot of <span className="font-serif italic">meaning.</span>
        </h2>
        <p className="mt-5 max-w-xs text-sm leading-7 text-muted-foreground">
          Discover self-care rituals and thoughtful sets for them. Or a
          well-deserved moment for you.
        </p>
        <Button
          asChild
          variant="link"
          className="mt-7 h-auto w-fit gap-3 px-0 text-xs"
        >
          <a href="#self-care">
            Explore gifts & rituals <ArrowUpRight className="size-4" />
          </a>
        </Button>
      </div>
      <div className="grid grid-cols-2">
        <div className="relative min-h-72 sm:min-h-96">
          <Image
            src={categoryScenes.selfCare}
            alt="A complete self-care ritual with oils, creams and natural ingredients"
            fill
            sizes="(max-width: 768px) 50vw, 400px"
            className="object-cover grayscale"
          />
        </div>
        <div className="relative min-h-72 sm:min-h-96">
          <Image
            src={categoryScenes.gifting}
            alt="A coordinated ceramic collection arranged with linen as a thoughtful home gift"
            fill
            sizes="(max-width: 768px) 50vw, 400px"
            className="object-cover grayscale"
          />
        </div>
      </div>
    </section>
  );
}
