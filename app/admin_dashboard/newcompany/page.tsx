import { CompanyForm } from "@/components/forms/CompanyForm";
import { createClient } from "@/utils/supabase/server";



export default async function Newcompaniy() {
    const supabase = createClient()

    const {data: tpmembers, error: tperror} = await supabase
        .from("tp_members")
        .select("*")

    if(tperror) {
        return tperror
    }


    return (
        <div className="flex flex-col min-h-screen items-center">
            <h1 className="text-3xl font-semi m-10">Legg til en ny bedrift</h1>

            <CompanyForm tpMembers={tpmembers}></CompanyForm>
        </div>
    )
}