import { DataTableSkeleton, PageContainer } from "@/components";
import { Skeleton } from "@/components/ui/skeleton";

export function DashboardListSkeleton({
  loadingLabel,
}: {
  loadingLabel: string;
}) {
  return (
    <PageContainer variant="dashboard">
      <div aria-hidden="true" className="mb-8 space-y-3">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-4 w-72 max-w-full" />
      </div>
      <DataTableSkeleton loadingLabel={loadingLabel} />
    </PageContainer>
  );
}
