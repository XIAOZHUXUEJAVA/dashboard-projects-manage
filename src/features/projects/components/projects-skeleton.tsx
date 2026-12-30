import { Skeleton } from "@/components/ui/skeleton";
import { SKELETON_SHELL } from "@/lib/styles";

export function ProjectsSkeleton() {
  return (
    <div className={SKELETON_SHELL}>
      <div className="flex items-end justify-between gap-3">
        <div className="space-y-2">
          <Skeleton className="h-7 w-28" />
          <Skeleton className="h-4 w-52" />
        </div>
        <Skeleton className="h-8 w-28 rounded-xl" />
      </div>
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Skeleton className="h-8 w-56 rounded-xl" />
            <Skeleton className="h-8 w-20 rounded-xl" />
            <Skeleton className="h-8 w-20 rounded-xl" />
          </div>
          <Skeleton className="h-8 w-28 rounded-xl" />
        </div>
        <div className="divide-y overflow-hidden rounded-2xl border bg-card">
          {Array.from({ length: 6 }).map((_, index) => (
            <div key={index} className="flex h-14 items-center gap-4 px-4">
              <Skeleton className="size-8 rounded-[10px]" />
              <div className="flex-1 space-y-1.5">
                <Skeleton className="h-3.5 w-40" />
                <Skeleton className="h-3 w-56" />
              </div>
              <Skeleton className="h-6 w-16 rounded-lg" />
              <Skeleton className="h-6 w-20 rounded-full" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
