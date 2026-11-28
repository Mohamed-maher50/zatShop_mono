"use client";

import { UserRound, LogOut } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { signOut, useSession } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { Link, getPathname } from "@/lib/navigation";

export function StorefrontAccountMenu() {
  const { data: session, status } = useSession();
  const t = useTranslations("storefront");
  const locale = useLocale();

  return (
    <DropdownMenu dir={locale === "ar" ? "rtl" : "ltr"}>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="size-11 rounded-full"
          aria-label={t("yourProfile")}
        >
          <Avatar>
            <AvatarImage
              src={session?.user?.image ?? undefined}
              alt=""
              className="object-cover"
            />
            <AvatarFallback className="bg-transparent">
              <UserRound aria-hidden="true" />
            </AvatarFallback>
          </Avatar>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" sideOffset={8} className="w-56">
        <DropdownMenuGroup>
          <DropdownMenuItem asChild className="min-h-11">
            <Link href="/profile">{t("yourProfile")}</Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild className="min-h-11">
            <Link href="/about">{t("ourStory")}</Link>
          </DropdownMenuItem>
        </DropdownMenuGroup>
        {status === "authenticated" && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuItem
                className="min-h-11"
                onSelect={() =>
                  void signOut({
                    callbackUrl: getPathname({ href: "/auth/login", locale }),
                  })
                }
              >
                <LogOut aria-hidden="true" />
                {t("signOut")}
              </DropdownMenuItem>
            </DropdownMenuGroup>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
