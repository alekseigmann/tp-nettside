

export const dynamic = "force-dynamic"

import { trpc } from "@/server/api/trpc/server";
import { Skeleton } from "@/components/ui/skeleton";
import CareerStatsHeader from "@/components/user/CareerStatsHeader";
import JobListingsTable from "@/components/user/JobListingsTable";
import { isAdmin } from "@/utils/supabase/auth";
import JobadDisplay from "@/components/user/JobadDisplay";

export default async function JobAds() {
  try {
    // Fetch jobs and companies using server-side tRPC
    const [jobs, companies] = await Promise.all([
      trpc.jobs.getAll(),
      trpc.companies.getAll(),
    ]);

    // Check if the current user is an admin
    const adminStatus = await isAdmin();

    // Calculate stats for the header
    const totalJobs = jobs?.length || 0;

    // Calculate the number of unique companies with job listings
    const uniqueCompanyIds = new Set(jobs?.map((job) => job.company) || []);
    const uniqueCompanies = uniqueCompanyIds.size;

    return (
      <div className="flex flex-col min-h-screen max-w-screen">
        <div className="relative overflow-hidden">
          <img
            className="w-full h-[400px] object-cover object-[50%_35%]"
            src="https://wbvqhlhkrjfsqradtgxa.supabase.co/storage/v1/object/public/images/background/Jobad.JPG"
            alt=""
          />
          <h1 className="absolute text-header top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-white font-bold">
            Stillingsannonser
          </h1>
        </div>

        <JobadDisplay
          jobads={jobs || []}
          companies={companies || []}
          isAdmin={adminStatus}
        />
      </div>
    );
  } catch (error) {
    console.error("Error loading job listings:", error);
    return (
      <div className="flex flex-col min-h-screen max-w-screen bg-white">
        {/* Error state UI */}
        <div className="container mx-auto px-4 py-16 text-center">
          <h2 className="text-2xl font-bold mb-4">Noe gikk galt</h2>
          <p className="mb-8">
            Det oppstod en feil ved lasting av stillingsannonser. Vennligst prøv
            igjen senere.
          </p>
        </div>
      </div>
    );
  }
}
