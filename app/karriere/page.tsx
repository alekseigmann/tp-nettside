"use server";

import { trpc } from "@/server/api/trpc/server";
import { Skeleton } from "@/components/ui/skeleton";
import CareerStatsHeader from "@/components/user/CareerStatsHeader";
import JobListingsTable from "@/components/user/JobListingsTable";
import { isAdmin } from "@/utils/supabase/auth";

export default async function Karriere() {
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
        <CareerStatsHeader
          totalJobs={totalJobs}
          uniqueCompanies={uniqueCompanies}
        />
        {/* Pass server-fetched data to client component */}
        <JobListingsTable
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
