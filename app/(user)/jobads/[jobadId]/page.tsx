"use client";
import Jobadcard from "@/components/user/jobadcard";
import useJob from "@/hooks/useJob";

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
