"use client";
import { trpc } from "@/server/api/trpc/client";
import type { JobListing } from "../app/global";

const useJobs = () => {
  const result = trpc.jobs.getAll.useQuery(undefined, {
    select: (data) => data as JobListing[],
  });
  return { jobs: result.data, jobsLoading: result.isLoading };
};

export default useJobs;
