"use client";

import { LogOut } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { signOut, useSession } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { getPathname } from "@/lib/navigation";

export function StorefrontLogout() {
  const locale = useLocale();
  const { status } = useSession();
  const t = useTranslations("storefront");

  if (status !== "authenticated") return null;

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon-sm"
      aria-label={t("signOut")}
      title={t("signOut")}
      onClick={() => void signOut({ callbackUrl: getPathname({ href: "/auth/login", locale }) })}
    >
      <LogOut aria-hidden="true" className="size-4" />
    </Button>
  );
}
