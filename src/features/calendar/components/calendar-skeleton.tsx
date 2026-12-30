import { Skeleton } from "@/components/ui/skeleton";
import { SKELETON_SHELL } from "@/lib/styles";

export function CalendarSkeleton() {
  return (
    <div className={SKELETON_SHELL}>
      <div className="flex items-end justify-between gap-3">
        <div className="space-y-2">
          <Skeleton className="h-7 w-24" />
          <Skeleton className="h-4 w-64" />
        </div>
        <Skeleton className="h-8 w-24 rounded-xl" />
      </div>
      <div className="grid items-start gap-[var(--gap)] xl:grid-cols-[minmax(0,1fr)_320px]">
        <div className="overflow-hidden rounded-2xl border bg-card">
          <div className="flex items-center gap-2 border-b px-3 py-2.5 md:px-4">
            <Skeleton className="size-7 rounded-xl" />
            <Skeleton className="size-7 rounded-xl" />
            <Skeleton className="ml-1 h-5 w-28" />
            <div className="ml-auto flex gap-2">
              <Skeleton className="h-7 w-16 rounded-xl" />
              <Skeleton className="h-7 w-24 rounded-xl" />
            </div>
          </div>
          <div className="grid grid-cols-7 border-b py-2">
            {Array.from({ length: 7 }).map((_, index) => (
              <Skeleton key={index} className="mx-auto h-3 w-8" />
            ))}
          </div>
          <div className="grid grid-cols-7">
            {Array.from({ length: 42 }).map((_, index) => (
              <div
                key={index}
                className="min-h-16 border-r border-b p-1.5 sm:min-h-28"
              >
                <Skeleton className="size-6 rounded-full" />
              </div>
            ))}
          </div>
        </div>
        <div className="rounded-2xl border bg-card p-card">
          <Skeleton className="h-5 w-36" />
          <Skeleton className="mt-2 h-3.5 w-52" />
          <div className="mt-4 space-y-2">
            <Skeleton className="h-16 w-full rounded-xl" />
            <Skeleton className="h-16 w-full rounded-xl" />
          </div>
        </div>
      </div>
    </div>
  );
}
