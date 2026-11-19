import { PageContainer } from "@/components";

export function ProductDetailSkeleton() {
  return (
    <PageContainer className="animate-pulse pb-20">
      <div className="my-7 h-3 w-44 bg-muted" />
      <div className="grid gap-10 border-t pt-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-16">
        <div className="aspect-square bg-product-bg dark:bg-muted" />
        <div className="space-y-7 py-4">
          <div className="h-3 w-24 bg-muted" />
          <div className="h-12 w-3/4 bg-muted" />
          <div className="h-4 w-32 bg-muted" />
          <div className="h-8 w-36 bg-muted" />
          <div className="h-12 w-full bg-muted" />
        </div>
      </div>
    </PageContainer>
  );
}
