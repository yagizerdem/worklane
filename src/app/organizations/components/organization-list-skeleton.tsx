import { Skeleton } from "@components/ui/skeleton";

export function OrganizationListSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading organizations" className="flex flex-col gap-3">
      <Skeleton className="h-5 w-28" />
      <div className="divide-y overflow-hidden rounded-2xl border bg-card">
        {Array.from({ length: 3 }, (_, index) => (
          <div
            key={index}
            className="flex min-h-18 items-center gap-3 px-4 py-3.5 sm:gap-4 sm:px-5"
          >
            <Skeleton className="size-11 shrink-0 rounded-xl" />
            <div className="flex flex-1 flex-col gap-2">
              <Skeleton className="h-4 w-2/5" />
              <Skeleton className="h-3.5 w-3/5" />
            </div>
            <Skeleton className="h-4 w-8" />
          </div>
        ))}
      </div>
    </div>
  );
}
