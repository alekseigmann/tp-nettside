"use client";
import { trpc } from "@/server/api/trpc/client";
import type { Company } from "../app/global";

const useCompanies = () => {
  const getAll = trpc.companies.getAll.useQuery(undefined, {
    select: (data) => data as Company[],
  });
  return { companies: getAll.data, companiesLoading: getAll.isLoading };
};

export default useCompanies;
