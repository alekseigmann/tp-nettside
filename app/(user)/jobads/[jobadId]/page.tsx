import Jobadcard from "@/components/user/jobadcard";
import { createClient } from "@/utils/supabase/server"; 

export default async function JobadDetails({ params }: { params: { jobadId: string } }) {
    const supabase = createClient();

    // Decode the company name (it might be URL-encoded)
    const id = decodeURIComponent(params.jobadId);
    
    const { data: jobad, error } = await supabase
        .from("jobads")
        .select("*")
        .eq("id", id)
        .single();

    const { data: company, error: companyerror } = await supabase
        .from("companies")
        .select("*")
        .eq("org_number", jobad.company)
        .single();

    console.log(jobad)


    if (error) {
        return error;
    }

    return (
        <div className="flex flex-col min-h-screen m-4">
            <Jobadcard jobad={jobad} company={company}></Jobadcard>
        </div>
    );
}
