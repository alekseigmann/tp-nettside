import { Company } from "@/app/global";
import CompanyListItem from "@/components/admin/CompanyListItem";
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

    const companies : Company[] = data
    
    return (
        <div className="flex flex-col min-h-screen">
            <h1 className="flex flex-row w-full items-center justify-center text-3xl font-semi mt-10">
                Bedrifter
            </h1>

            <div className="flex flex-row justify-center mt-10">
                <div className="flex flex-row w-2/3 justify-between border-4 rounded-lg px-10 py-4 space-x-8">
                    
                    <Input className="w-1/3" placeholder="Søk etter bedrift"/>
                    
                    <Button className="w-1/3">
                        Ansvarlig
                    </Button>
                    <Button className="w-1/3">
                        Legg til ny bedrift +
                    </Button>
                </div>
            </div>

            <div className="flex flex-col items-center justify-center w-full mt-20">
                <div className="flex flex-row border-2 rounded-t-md w-5/6 m-2 bg-slate-100">
                    <div className="flex flex-row items-center justify-center w-1/5 border-r-4 py-2 h-ful">
                        <p className="font-bold">Bedrift</p>
                    </div>
                    <div className="flex flex-row items-center justify-center w-1/5 border-r-4 py-2 h-full">
                        <p className="font-bold">Ansvarlig</p>
                    </div>
                    <div className="flex flex-row items-center justify-center w-1/5 border-r-4 py-2 h-full">
                        <p className="font-bold">Kontaktperson</p>
                    </div>
                    <div className="flex flex-row items-center justify-center w-1/5 border-r-4 py-2 h-full">
                        <p className="font-bold">Ny kommentar</p>
                    </div>
                    <div className="flex flex-row items-center justify-center w-1/5 py-2 h-full">
                        <p className="font-bold">Status</p>
                    </div>
                </div>
            </div>

            <div className="flex flex-col items-center justify-center w-full mt-2">
                    {companies.map((company, key) => (
                        <CompanyListItem key={key} company={company}></CompanyListItem>
                    ))}
            </div>

        </div>
    )
}