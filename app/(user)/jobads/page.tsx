import Jobadsdisplay from "@/components/user/jobadsdisplay"
import { createClient } from "@/utils/supabase/server"


export default async function Stillingsannonser() {
    const supabase = createClient()

    const { data: jobads, error: jobaderror} = await supabase
        .from("jobads")
        .select("*")

    if(jobaderror) {
            return jobaderror
        }

    const companyIds = jobads.map((jobad) => jobad.company)

    const { data: companies, error: companyerror } = await supabase
        .from("companies")
        .select("*")
        .in("org_number", companyIds)

    if(companyerror) {
        return companyerror
    }


    return (
        <div className="flex flex-col min-h-screen max-w-screen">
            <Jobadsdisplay jobads={jobads} companies={companies}></Jobadsdisplay>
        </div>
    )
}