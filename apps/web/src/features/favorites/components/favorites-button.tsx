"use client";

import { Heart } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useShopping } from "@/features/shopping";

export function FavoritesButton({ locale }: { locale: string }) {
  const { favorites } = useShopping();
  return (
    <Button asChild variant="ghost" size="icon-sm" className="relative">
      <Link
        href={`/${locale}/favorites`}
        aria-label={`Favorites, ${favorites.length} saved products`}
      >
        <Heart className="size-4" />
        {favorites.length > 0 && (
          <span className="absolute -end-1 -top-1 flex size-4 items-center justify-center rounded-full bg-primary text-[9px] text-primary-foreground">
            {favorites.length}
          </span>
        )}
      </Link>
    </Button>
  );
}
