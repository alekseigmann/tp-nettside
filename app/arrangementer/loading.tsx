"use client";

import { Skeleton } from "@/components/ui/skeleton";

export default function ArrangementerLoading() {
  return (
    <div className="flex flex-col min-h-screen max-w-screen">
      {/* Skeleton for EventStatsHeader */}
      <div className="bg-white p-6 sm:p-10">
        <div className="container mx-auto">
          <Skeleton className="h-10 w-64 bg-muted mb-6" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-muted/10 rounded-lg p-6">
              <Skeleton className="h-6 w-40 bg-muted mb-2" />
              <Skeleton className="h-10 w-24 bg-muted" />
            </div>
            <div className="bg-muted/10 rounded-lg p-6">
              <Skeleton className="h-6 w-40 bg-muted mb-2" />
              <Skeleton className="h-10 w-24 bg-muted" />
            </div>
          </div>
        </div>
      </div>

      {/* Skeleton for EventListingsTable */}
      <div className="container mx-auto p-4 sm:p-6">
        {/* Search and filter controls */}
        <div className="mb-6 flex flex-col sm:flex-row gap-4 items-start sm:items-center">
          <Skeleton className="h-10 w-full sm:w-64 bg-muted" />
          <Skeleton className="h-10 w-full sm:w-40 bg-muted" />
          <Skeleton className="h-10 w-full sm:w-40 bg-muted" />
        </div>

        {/* Table skeleton */}
        <div className="bg-card rounded-md shadow">
          {/* Table header skeleton */}
          <div className="border-b p-4">
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-4">
              <Skeleton className="h-6 w-full bg-muted" />
              <Skeleton className="h-6 w-full bg-muted hidden sm:block" />
              <Skeleton className="h-6 w-full bg-muted" />
              <Skeleton className="h-6 w-full bg-muted hidden sm:block" />
              <Skeleton className="h-6 w-full bg-muted hidden sm:block" />
              <Skeleton className="h-6 w-full bg-muted" />
            </div>
          </div>

          {/* Table rows skeletons - create 5 rows */}
          {Array(5)
            .fill(0)
            .map((_, index) => (
              <div key={`skeleton-${index}`} className="border-b p-4">
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-4">
                  <Skeleton className="h-6 w-full bg-muted" />
                  <Skeleton className="h-6 w-full bg-muted hidden sm:block" />
                  <Skeleton className="h-6 w-full bg-muted" />
                  <Skeleton className="h-6 w-full bg-muted hidden sm:block" />
                  <Skeleton className="h-6 w-full bg-muted hidden sm:block" />
                  <Skeleton className="h-6 w-full bg-muted" />
                </div>
              </div>
            ))}
        </div>
      </div>
    </div>
  );
}
