import EventListingsTable from "@/components/user/EventListingsTable";
import EventStatsHeader from "@/components/user/EventStatsHeader";
import { trpc } from "@/server/api/trpc/server";
import { getUserData } from "@/utils/auth-helpers";
import Image from "next/image";
import { Suspense } from "react";

// Allow static generation - auth will be handled client-side
export const dynamic = "force-static";

export default async function Arrangementer() {
  return (
    <div className="flex flex-col min-h-screen max-w-screen">
      {/* IMAGE SECTION */}
      <div className="relative">
        <Image
          src="https://wbvqhlhkrjfsqradtgxa.supabase.co/storage/v1/object/public/images/background/arrangementforside.JPG"
          alt="Arrangementer bakgrunn"
          width={1920}
          height={400}
          className="w-full h-[400px] object-cover"
          priority={false}
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 100vw, 100vw"
        />
        <h1 className="absolute text-header top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-white font-bold">
          Arrangementer
        </h1>
      </div>

      {/* Client-side data fetching with pagination */}
      <Suspense
        fallback={
          <div className="flex gap-8 p-8">
            <div className="w-64">
              <div className="animate-pulse bg-gray-200 h-96 rounded"></div>
            </div>
            <div className="flex-1">
              <div className="animate-pulse space-y-4">
              {[...Array(5)].map((_, i) => (
                <div key={`page-skeleton-${i}`} className="bg-gray-200 h-32 rounded"></div>
              ))}
              </div>
            </div>
          </div>
        }
      >
        <EventListingsTable />
      </Suspense>
    </div>
  );
}
