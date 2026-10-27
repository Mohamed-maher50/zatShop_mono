import { ArrowUpRight } from "lucide-react";
import Link from "next/link";

import { Eyebrow, Paragraph, SectionTitle } from "@/components";
import { Button } from "@/components/ui/button";

interface OurStorySectionProps {
  locale: string;
}

export function OurStorySection({ locale }: OurStorySectionProps) {
  return (
    <section
      id="our-story"
      className="my-8 flex scroll-mt-36 flex-col items-start justify-between gap-8 border-y py-12 md:flex-row md:items-end"
    >
      <div>
        <Eyebrow>The zat. point of view</Eyebrow>
        <SectionTitle>
          Many good things.
          <br />
          One considered collection.
        </SectionTitle>
      </div>
      <div className="max-w-sm">
        <Paragraph muted>
          Different styles, different rituals, the same attention to detail.
          Explore until you find the things that feel like you.
        </Paragraph>
        <Button
          asChild
          variant="link"
          className="mt-5 h-auto gap-3 px-0 text-xs"
        >
          <Link href={`/${locale}/about`}>
            Our story <ArrowUpRight className="size-4" />
          </Link>
        </Button>
      </div>
    </section>
  );
}
