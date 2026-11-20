"use client";

import { Heart } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/lib/navigation";
import { Button } from "@/components/ui/button";
import { useWishlist } from "@/features/wishlist";

export function FavoritesButton() {
  const t = useTranslations("footer");
  const { isAuthenticated, products } = useWishlist();
  if (!isAuthenticated) return null;
  return (
    <Button asChild variant="ghost" size="icon-sm" className="relative">
      <Link
        href="/favorites"
        aria-label={`${t("favorites")} (${products.length})`}
      >
        <Heart className="size-4" />
        {products.length > 0 && (
          <span className="absolute -end-1 -top-1 flex size-4 items-center justify-center rounded-full bg-primary text-[9px] text-primary-foreground">
            {products.length}
          </span>
        )}
      </Link>
    </Button>
  );
}
