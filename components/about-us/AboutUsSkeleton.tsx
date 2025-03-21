import { Skeleton } from "@/components/ui/skeleton";

export function AboutUsSkeleton() {
  return (
    <div className="w-full space-y-6">
      <div className="max-w-screen-xl mx-auto px-4 sm:px-6 py-24">
        <div className="flex flex-col items-center">
          <Skeleton className="h-24 w-3/4 mb-6" />
          <Skeleton className="h-12 w-1/2 mb-20" />
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <Skeleton className="h-80 w-full rounded-2xl" />
          <Skeleton className="h-80 w-full rounded-2xl" />
        </div>
      </div>

      <div className="max-w-screen-xl mx-auto px-4 sm:px-6 py-20">
        <div className="flex flex-col items-center">
          <Skeleton className="h-16 w-1/3 mb-6" />
          <Skeleton className="h-8 w-1/2 mb-16" />
        </div>

        <div className="grid gap-10 md:grid-cols-3">
          {Array(3)
            .fill(0)
            .map((_, i) => (
              <div key={i} className="flex flex-col items-center">
                <Skeleton className="h-12 w-12 mb-5 rounded-2xl" />
                <Skeleton className="h-8 w-3/4 mb-3" />
                <Skeleton className="h-24 w-full" />
              </div>
            ))}
        </div>
      </div>

      <div className="max-w-screen-xl mx-auto px-4 sm:px-6 py-20">
        <div className="flex flex-col items-center">
          <Skeleton className="h-8 w-1/4 mb-6" />
          <Skeleton className="h-16 w-2/3 mb-10" />
          <Skeleton className="h-8 w-1/2 mb-16" />
        </div>

        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
          {Array(8)
            .fill(0)
            .map((_, i) => (
              <div key={i} className="flex flex-col items-center">
                <Skeleton className="h-24 w-24 rounded-full mb-4" />
                <Skeleton className="h-6 w-3/4 mb-2" />
                <Skeleton className="h-4 w-1/2 mb-4" />
                <Skeleton className="h-4 w-3/4" />
              </div>
            ))}
        </div>
      </div>
    </div>
  );
}
