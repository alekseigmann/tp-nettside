import { Skeleton } from "@/components/ui/skeleton";

export default function KalenderLoading() {
  return (
    <div className="container mx-auto px-2 sm:px-4 py-4 h-full">
      <div className="flex items-center space-x-4 mb-3">
        <Skeleton className="h-8 w-48" />
      </div>

      <div className="w-full overflow-x-auto overflow-y-hidden pb-4">
        <div className="min-w-[800px] md:min-w-0">
          <div className="bg-card rounded-lg border shadow-sm">
            {/* Filter Bar */}
            <div className="flex justify-between items-center p-4">
              <div></div>
              <Skeleton className="h-8 w-20" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 p-4">
              {/* Calendar Section Skeleton */}
              <div className="lg:col-span-3">
                <div className="flex flex-col h-full max-h-[70vh]">
                  {/* Date Controls */}
                  <div className="flex justify-between items-center mb-2">
                    <div className="flex gap-2">
                      <Skeleton className="h-9 w-32" />
                      <Skeleton className="h-9 w-24" />
                    </div>
                    <div className="flex gap-1">
                      <Skeleton className="h-8 w-8 rounded-md" />
                      <Skeleton className="h-8 w-8 rounded-md" />
                    </div>
                  </div>

                  {/* Calendar Grid */}
                  <div className="border rounded-md overflow-hidden flex-1">
                    {/* Calendar Header */}
                    <div className="grid grid-cols-7 py-1">
                      {Array.from({ length: 7 }).map((_, i) => (
                        <div key={i} className="p-3 text-right">
                          <Skeleton className="h-4 w-10 ml-auto" />
                        </div>
                      ))}
                    </div>

                    {/* Calendar Body */}
                    <div className="overflow-y-auto max-h-[calc(70vh-100px)]">
                      <div className="grid grid-cols-7">
                        {Array.from({ length: 35 }).map((_, i) => (
                          <div
                            key={i}
                            className="aspect-square border p-1 relative"
                          >
                            <Skeleton className="h-4 w-4 absolute top-1 left-1" />
                            {i % 7 === 3 && (
                              <div className="mt-6">
                                <Skeleton className="h-3 w-full max-w-[80%] mb-1" />
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Events Section Skeleton */}
              <div className="lg:col-span-1">
                <div className="h-full border rounded-md p-3 shadow-sm max-h-[70vh] overflow-y-auto">
                  <div className="mb-3 sticky top-0 bg-card pt-1 pb-2 z-10">
                    <Skeleton className="h-6 w-48" />
                  </div>

                  {Array.from({ length: 5 }).map((_, i) => (
                    <div key={i} className="mb-2">
                      <div className="flex items-start p-2 border rounded-md">
                        <Skeleton className="h-2 w-2 rounded-full mt-1 mr-2" />
                        <div className="flex-1">
                          <Skeleton className="h-4 w-full max-w-[80%] mb-2" />
                          <Skeleton className="h-3 w-24 mb-2" />
                          <Skeleton className="h-5 w-16 rounded-full" />
                        </div>
                      </div>
                    </div>
                  ))}

                  <div className="mt-3 text-center sticky bottom-0 bg-card pt-2">
                    <Skeleton className="h-8 w-36 mx-auto" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
