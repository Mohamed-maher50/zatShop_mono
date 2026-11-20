import { Skeleton } from "@/components/ui";

export function FavoritesSkeleton({ label }: { label: string }) {
  return (
    <div
      role="status"
      aria-label={label}
      className="grid grid-cols-2 gap-x-4 gap-y-10 pt-9 md:grid-cols-3 md:gap-x-6 xl:grid-cols-4"
    >
      {Array.from({ length: 8 }, (_, index) => (
        <div key={index} className="space-y-4" aria-hidden="true">
          <Skeleton className="aspect-[1/1.12] w-full rounded-none motion-reduce:animate-none" />
          <Skeleton className="h-5 w-3/4 rounded-none motion-reduce:animate-none" />
          <Skeleton className="h-4 w-1/2 rounded-none motion-reduce:animate-none" />
          <Skeleton className="h-10 w-full rounded-none motion-reduce:animate-none" />
        </div>
      ))}
    </div>
  );
}
