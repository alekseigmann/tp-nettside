import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft } from "lucide-react";

export default function Loading() {
  return (
    <div className="container mx-auto py-8 px-4 space-y-8">
      {/* Back button skeleton */}
      <div className="flex items-center mb-6">
        <ArrowLeft className="mr-2 h-4 w-4 text-muted-foreground" />
        <span className="text-muted-foreground">Tilbake til brukere</span>
      </div>

      {/* User header skeleton */}
      <div className="flex flex-col md:flex-row gap-6 mb-8">
        <div className="flex-1">
          <Skeleton className="h-10 w-64 mb-2" /> {/* Name */}
          <Skeleton className="h-6 w-48 mb-4" /> {/* Email */}
          <div className="flex gap-2 mb-4">
            <Skeleton className="h-8 w-32 rounded-full" /> {/* Badge */}
          </div>
        </div>
        <Skeleton className="h-10 w-32" /> {/* Add penalty button */}
      </div>

      {/* Penalties list skeleton */}
      <div className="space-y-4">
        <div className="flex justify-between items-center mb-4">
          <Skeleton className="h-8 w-40" /> {/* Section title */}
          <Skeleton className="h-6 w-24" /> {/* Count */}
        </div>

        <div className="rounded-md border overflow-hidden">
          {/* Table header */}
          <div className="h-12 bg-muted/50 flex items-center px-4 border-b">
            <Skeleton className="h-4 w-32 mr-6" />
            <Skeleton className="h-4 w-40 mr-6" />
            <Skeleton className="h-4 w-24 mr-6" />
            <Skeleton className="h-4 w-20" />
          </div>

          {/* Table rows */}
          {Array(3)
            .fill(0)
            .map((_, i) => (
              <div
                key={i}
                className="h-16 flex items-center justify-between px-4 border-b"
              >
                <div className="flex items-center gap-6">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-4 w-40" />
                  <Skeleton className="h-4 w-24" />
                </div>
                <div className="flex gap-2">
                  <Skeleton className="h-8 w-8 rounded-md" />
                  <Skeleton className="h-8 w-8 rounded-md" />
                </div>
              </div>
            ))}
        </div>
      </div>

      {/* Penalty rules skeleton */}
      <div className="mt-8 p-6 border rounded-lg bg-muted/20">
        <Skeleton className="h-6 w-40 mb-4" />
        <div className="space-y-2">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-4 w-5/6" />
        </div>
      </div>
    </div>
  );
}
