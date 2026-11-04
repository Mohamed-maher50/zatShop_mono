import { ArrowUpRight } from "lucide-react";
import { useTranslations } from "next-intl";

import { Eyebrow, Paragraph, SectionTitle } from "@/components";
import { Button } from "@/components/ui/button";
import { Link } from "@/lib/navigation";

export function OurStorySection() {
  const t = useTranslations("homePage.story");
  return (
    <section
      id="our-story"
      className="my-8 flex scroll-mt-36 flex-col items-start justify-between gap-8 border-y py-12 md:flex-row md:items-end"
    >
      <div>
        <Eyebrow>{t("eyebrow")}</Eyebrow>
        <SectionTitle>
          {t("titleStart")}
          <br />
          {t("titleEnd")}
        </SectionTitle>
      </div>
      <div className="max-w-sm">
        <Paragraph muted>{t("description")}</Paragraph>
        <Button
          asChild
          variant="link"
          className="mt-5 h-auto gap-3 px-0 text-xs"
        >
          <Link href={`/about`}>
            {t("link")} <ArrowUpRight className="size-4" />
          </Link>
        </Button>
      </div>
    </section>
  );
}
