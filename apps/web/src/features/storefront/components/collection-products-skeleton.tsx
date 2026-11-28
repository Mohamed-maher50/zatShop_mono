import { Skeleton } from "@/components/ui";
import { cn } from "@/lib/utils";

export function CollectionProductsSkeleton({
  count = 8,
  variant = "grid",
}: {
  count?: number;
  variant?: "grid" | "rail" | "compact";
}) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-4",
        variant === "compact" && "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3",
        variant === "rail" && "flex overflow-hidden",
      )}
    >
      {Array.from({ length: count }, (_, index) => (
        <div
          key={index}
          className={cn(
            "min-w-0",
            variant === "rail" &&
              "basis-[72%] shrink-0 md:basis-1/3 lg:basis-1/4",
            variant === "compact" && "flex items-center gap-4",
          )}
        >
          <Skeleton
            className={cn(
              "aspect-[1/1.12] w-full rounded-none motion-reduce:animate-none",
              variant === "compact" && "aspect-square size-28 shrink-0",
            )}
          />
          <div className="flex-1 py-4">
            <Skeleton className="mb-3 h-4 w-3/4 motion-reduce:animate-none" />
            <Skeleton className="mb-4 h-4 w-1/3 motion-reduce:animate-none" />
            <Skeleton className="h-10 w-full rounded-none motion-reduce:animate-none" />
          </div>
        </div>
      ))}
    </div>
  );
}
