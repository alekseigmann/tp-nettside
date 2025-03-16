"use client";

import JobListingsTable from "@/components/user/JobListingsTable";
import useJobs from "@/hooks/useJobs";
import useCompanies from "@/hooks/useCompanies";
import { Skeleton } from "@/components/ui/skeleton";
import CareerStatsHeader from "@/components/user/CareerStatsHeader";

export default function Karriere() {
  const { jobs, jobsLoading } = useJobs();
  const { companies, companiesLoading } = useCompanies();

  if (jobsLoading || companiesLoading) {
    return (
      <div className="flex flex-col min-h-screen max-w-screen bg-white">
        {/* Skeleton for CareerStatsHeader */}
        <div className="w-full pt-28 pb-16 lg:pt-36 lg:pb-24 bg-white">
          <div className="container mx-auto">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
              <div className="flex gap-4 flex-col items-start">
                <Skeleton className="h-6 w-24" />
                <div className="flex gap-2 flex-col">
                  <Skeleton className="h-12 w-full max-w-xl" />
                  <Skeleton className="h-24 w-full max-w-sm" />
                </div>
              </div>
              <div className="flex justify-center items-center">
                <div className="grid grid-cols-2 gap-8 w-full">
                  <div className="flex flex-col items-center">
                    <Skeleton className="w-8 h-8 mb-4 rounded-full" />
                    <div className="flex flex-col items-center">
                      <Skeleton className="h-12 w-24 mb-2" />
                      <Skeleton className="h-6 w-32" />
                    </div>
                  </div>
                  <div className="flex flex-col items-center">
                    <Skeleton className="w-8 h-8 mb-4 rounded-full" />
                    <div className="flex flex-col items-center">
                      <Skeleton className="h-12 w-24 mb-2" />
                      <Skeleton className="h-6 w-32" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Skeleton for job listings */}
        <div className="container mx-auto px-4 py-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {/* Skeleton for filters panel */}
            <div className="md:col-span-1">
              <Skeleton className="h-[600px] w-full rounded-lg" />
            </div>

            {/* Skeleton for job listings */}
            <div className="md:col-span-3">
              <Skeleton className="h-[600px] w-full rounded-lg" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Calculate real stats for the header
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
      <JobListingsTable jobads={jobs || []} companies={companies || []} />
    </div>
  );
}
