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

    return (
        <div className="flex flex-col min-h-screen max-w-screen">
            <Jobadsdisplay jobads={jobads}></Jobadsdisplay>
        </div>
    )
}