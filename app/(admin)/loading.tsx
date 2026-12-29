import { ListSkeleton } from "@/components/admin/ui";
import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div className="mx-auto w-full max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:py-8">
      <Skeleton className="h-9 w-48" />
      <ListSkeleton />
    </div>
  );
}
