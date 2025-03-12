import { Company } from "@/app/global";
import { JobadForm } from "@/app/components/forms/JobadForm";
import { createClient } from "@/utils/supabase/server";

type NewjobadProps = {
  params: { id: string }; // Route parameters are provided here
};

const Newjobad = async ({ params }: NewjobadProps) => {
  const supabase = createClient();

  const { id } = params; // Extract the 'id' from the route

  const { data: company, error } = await supabase
    .from("Company")
    .select("*")
    .eq("id", id);

  if (error) {
    console.error(error);
  }

  return (
    <div className="flex flex-col w-full min-h-screen m-4 items-center">
      <h1 className="text-2xl mb-8">Ny stillingsannonse</h1>
      <div className="flex w-full justify-center">
        <JobadForm company={company} />{" "}
        {/* Pass 'id' to your client component */}
      </div>
    </div>
  );
};

export default Newjobad;
