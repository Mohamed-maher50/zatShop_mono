"use client";

import { LogOut } from "lucide-react";
import { useTranslations } from "next-intl";
import { signOut, useSession } from "next-auth/react";
import { Button } from "@/components/ui/button";

export function StorefrontLogout({ locale }: { locale: string }) {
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
      onClick={() => void signOut({ callbackUrl: `/${locale}/auth/login` })}
    >
      <LogOut aria-hidden="true" className="size-4" />
    </Button>
  );
}
