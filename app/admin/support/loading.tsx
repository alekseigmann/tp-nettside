import { Skeleton } from "@/components/ui/skeleton";
import { Shield, Users } from "lucide-react";

// Table skeleton for loading state
const TableSkeleton = () => (
  <div className="space-y-4">
    {/* Search and filters skeleton */}
    <div className="flex flex-col md:flex-row gap-4 mb-6">
      <Skeleton className="h-10 w-full md:w-64" />
      <div className="flex gap-2 flex-wrap">
        <Skeleton className="h-10 w-32" />
        <Skeleton className="h-10 w-48" />
      </div>
    </div>

    {/* Table header skeleton */}
    <div className="rounded-md border">
      <div className="h-12 bg-muted/50 border-b flex items-center px-4">
        <Skeleton className="h-4 w-4 mr-3" />
        <Skeleton className="h-4 w-28" />
        <Skeleton className="h-4 w-36 ml-8" />
        <Skeleton className="h-4 w-40 ml-8" />
        <Skeleton className="h-4 w-32 ml-8" />
      </div>

      {/* Table rows skeleton */}
      {Array(6)
        .fill(0)
        .map((_, i) => (
          <div key={i} className="h-16 flex items-center px-4 border-b">
            <Skeleton className="h-4 w-4 mr-3" />
            <Skeleton className="h-4 w-28" />
            <Skeleton className="h-4 w-36 ml-8" />
            <Skeleton className="h-4 w-40 ml-8" />
            <Skeleton className="h-4 w-32 ml-8" />
          </div>
        ))}
    </div>

    {/* Pagination skeleton */}
    <div className="flex items-center justify-end space-x-2 py-4">
      <Skeleton className="h-8 w-24" />
      <Skeleton className="h-8 w-8" />
      <Skeleton className="h-8 w-8" />
      <Skeleton className="h-8 w-24" />
    </div>
  </div>
);

export default function Loading() {
  return (
    <div className="container mx-auto py-10 px-4">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <h1 className="text-3xl font-bold">Supportsaker</h1>          
        <Skeleton className="h-10 w-48" /> {/* Add admin button skeleton */}
      </div>

      <div className="mb-8">
          <TableSkeleton />
      </div>

    </div>
  );
}
