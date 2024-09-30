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
    
    return (
        <div className="flex flex-col min-h-screen">

            <CompanyFilter companies={data}></CompanyFilter>
            
        </div>
    )
}