"use client";

import { Skeleton } from "@/components/ui/skeleton";

export default function ContactFormLoading() {
  return (
    <div className="bg-[#f4f4f4] min-h-screen py-10 px-4 md:px-20">
      <div className="bg-white rounded-xl shadow p-6 max-w-3xl mx-auto space-y-6">
        <Skeleton className="h-10 w-64 bg-muted" /> {/* Heading skeleton */}

        {/* Select input skeleton */}
        <div>
          <Skeleton className="h-5 w-24 bg-muted mb-2" />
          <Skeleton className="h-10 w-full bg-muted" />
        </div>

        {/* Textarea skeleton */}
        <div>
          <Skeleton className="h-5 w-32 bg-muted mb-2" />
          <Skeleton className="h-32 w-full bg-muted" />
        </div>

        {/* Button skeleton */}
        <div className="flex justify-end">
          <Skeleton className="h-10 w-36 bg-muted" />
        </div>
      </div>
    </div>
  );
}