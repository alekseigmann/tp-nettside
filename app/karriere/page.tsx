"use client";
import Jobadsdisplay from "@/components/user/jobadsdisplay";
import useJobs from "@/hooks/useJobs";
import useCompanies from "@/hooks/useCompanies";

export default function Karriere() {
  const { jobs, jobsLoading } = useJobs();
  const { companies, companiesLoading } = useCompanies();

  if (jobsLoading || companiesLoading) {
    return <div>Loading...</div>;
  }

  return (
    <div className="flex flex-col min-h-screen max-w-screen">
      <Jobadsdisplay jobads={jobs || []} companies={companies || []} />
    </div>
  );
}
