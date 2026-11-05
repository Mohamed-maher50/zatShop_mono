import { Skeleton } from "@/components/ui/skeleton";

export function CategoryStripSkeleton({
  loadingLabel,
}: {
  loadingLabel: string;
}) {
  return (
    <section
      role="status"
      aria-label={loadingLabel}
      className="my-10 border-y bg-background px-5 py-8 sm:px-9"
    >
      <span className="sr-only">{loadingLabel}</span>
      <Skeleton className="mx-auto mb-6 h-5 w-40 rounded-none motion-reduce:animate-none" />
      <div className="mx-8 flex overflow-hidden sm:mx-10">
        {Array.from({ length: 8 }, (_, index) => (
          <div
            key={index}
            aria-hidden="true"
            className="flex min-h-24 basis-1/3 shrink-0 flex-col items-center justify-center px-2 py-2 sm:basis-1/5 lg:basis-1/8"
          >
            <Skeleton className="size-8 rounded-none motion-reduce:animate-none" />
            <Skeleton className="mt-3 h-3 w-16 max-w-full rounded-none motion-reduce:animate-none" />
          </div>
        ))}
      </div>
    </section>
  );
}
