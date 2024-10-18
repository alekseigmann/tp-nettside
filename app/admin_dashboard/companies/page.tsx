import { Company } from "@/app/global";
import CompanyListItem from "@/components/admin/CompanyListItem";
import CompanyFilter from "@/components/admin/Company_filter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { createClient } from "@/utils/supabase/server";
import { ReactElement, JSXElementConstructor, ReactNode, ReactPortal, AwaitedReactNode } from "react";


export default async function Companies() {
    const supabase = createClient()

    const {data, error} = await supabase.from('companies').select('*')

    if(error) {
        return error
    }

    const {data: tpmembers, error: tpmembersError} = await supabase.from('tp_members').select('*')

    if(tpmembersError) {
        return tpmembersError
    }
    
    return (
        <div className="flex flex-col min-h-screen max-w-screen">

            <CompanyFilter companies={data} tpmembers={tpmembers}></CompanyFilter>
            
        </div>
    )
}