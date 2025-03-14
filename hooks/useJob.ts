"use client";
import { trpc } from "@/server/api/trpc/client";
import type { JobListing, Company } from "../app/global";

const useJob = (jobId: string) => {
  const jobResult = trpc.jobs.getOne.useQuery(jobId, {
    select: (data) => data as JobListing,
  });

  const companyResult = trpc.companies.getOne.useQuery(
    jobResult.data?.company ?? -1,
    { select: (data) => data as Company }
  );

  return {
    job: jobResult.data,
    jobLoading: jobResult.isLoading,
    jobError: jobResult.error,
    company: companyResult.data,
    companyLoading: companyResult.isLoading,
    companyError: companyResult.error,
  };
};

export default useJob;
