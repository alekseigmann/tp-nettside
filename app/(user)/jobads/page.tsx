"use client";
import Jobadsdisplay from "@/app/components/user/jobadsdisplay";
import useJobs from "@/app/hooks/useJobs";
import useCompanies from "@/app/hooks/useCompanies";

export default function Stillingsannonser() {
  const { jobs, jobsLoading } = useJobs();
  const { companies, companiesLoading } = useCompanies();

  if (jobsLoading || companiesLoading) {
    return <div>Loading...</div>;
  }

  return (
    <div className="flex flex-col min-h-screen max-w-screen">
      <Jobadsdisplay jobads={jobs} companies={companies} />
    </div>
  );
}
