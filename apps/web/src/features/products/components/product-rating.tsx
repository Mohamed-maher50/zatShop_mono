import { Star } from "lucide-react";

import { cn } from "@/lib/utils";

interface ProductRatingProps {
  rating: number;
  reviewCount?: number;
  ariaLabel: string;
}

export function ProductRating({
  rating,
  reviewCount,
  ariaLabel,
}: ProductRatingProps) {
  const filledStars = Math.min(5, Math.max(0, Math.round(rating)));

  return (
    <div
      role="img"
      aria-label={ariaLabel}
      className="flex items-center gap-0.5 text-foreground"
    >
      {Array.from({ length: 5 }, (_, index) => (
        <Star
          key={index}
          aria-hidden="true"
          className={cn(
            "size-2.5 sm:size-3",
            index < filledStars ? "fill-current" : "text-muted-foreground",
          )}
        />
      ))}
      {reviewCount !== undefined && (
        <span className="ms-1 text-[10px] text-muted-foreground">
          ({reviewCount})
        </span>
      )}
    </div>
  );
}
