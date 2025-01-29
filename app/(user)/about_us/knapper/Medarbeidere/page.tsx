'use client'

import { Company, Tpmember } from "@/app/global";
import CompanyListItem from "@/components/admin/CompanyListItem";
import CompanyFilter from "@/components/admin/Company_filter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { createClient } from "@/utils/supabase/client";
import { ReactElement, JSXElementConstructor, ReactNode, ReactPortal, AwaitedReactNode, useEffect, useState } from "react";




export default function Medarbeidere() {
    const supabase = createClient()

    const [members, setmembers] = useState<Tpmember[]>([])

    useEffect(() => {
        const  fetchmembers = async () => {
            const {data: tpmembers, error: tpmembersError} = await supabase.from('tp_members').select('*')

            if(tpmembersError) {
                return tpmembersError
            }
            setmembers(tpmembers)
            console.log(tpmembers)
        }

        fetchmembers();
    }, []);

    return (
        <div>
            {members.map(mem => (
                <div>
                    {mem.id}
                </div>
            ))}
        </div>  
      
           
    );
}