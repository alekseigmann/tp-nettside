"use client";
import Jobadcard from "@/app/components/user/jobadcard";
import useJob from "@/app/hooks/useJob";
import useCompany from "@/app/hooks/useCompany";

export default function JobadDetails({
  params,
}: {
  params: { jobadId: string };
}) {
  const { job, jobLoading, jobError, company, companyLoading, companyError } =
    useJob(params.jobadId);

  if (jobLoading || companyLoading) {
    return <div>Loading...</div>;
  }

  return (
    <div className="flex flex-col min-h-screen m-4">
      <Jobadcard jobad={job} company={company} />
    </div>
  );
}
