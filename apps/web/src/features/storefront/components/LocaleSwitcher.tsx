"use client";

import { GlobeIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLocale } from "next-intl";
import {
  usePathname,
  useRouter,
} from "@/features/dashboard/lib/i18n/navigation";

const nextLocale = {
  ar: "en",
  en: "ar",
} as const;

export function LocaleSwitcher() {
  const locale = useLocale() as keyof typeof nextLocale;
  const pathname = usePathname();
  const router = useRouter();
  const destinationLocale = nextLocale[locale];

  return (
    <Button
      aria-label={`Switch to ${destinationLocale === "ar" ? "Arabic" : "English"}`}
      className="gap-1.5"
      onClick={() =>
        router.replace(pathname, { locale: destinationLocale, scroll: false })
      }
      size="sm"
      variant="ghost"
    >
      <GlobeIcon className="size-4" />
      {destinationLocale === "ar" ? "العربية" : "English"}
    </Button>
  );
}
