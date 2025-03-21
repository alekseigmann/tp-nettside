"use client";
import { trpc } from "@/server/api/trpc/client";
import type { Company } from "../app/global";

const useCompany = (companyId: number) => {
  const result = trpc.companies.getOne.useQuery(companyId, {
    select: (data) => data as Company,
  });
  return {
    company: result.data,
    companyLoading: result.isLoading,
    companyError: result.error,
  };
};

export default useCompany;
