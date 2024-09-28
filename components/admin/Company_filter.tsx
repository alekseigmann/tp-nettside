'use client'

import { Company } from "@/app/global";
import { Input } from "../ui/input";
import { Button } from "../ui/button";
import { useEffect, useState } from "react";
import CompanyListItem from "./CompanyListItem";
import Link from "next/link";


type companylistitemprops = {
    companies: Company[]
}


const CompanyFilter = ({companies}: companylistitemprops) => {
    const [searchTerm, setSearchTerm] = useState("");
    const [displayedCompanies, setdisplayedCompanies] = useState(companies)

    const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setSearchTerm(e.target.value);
      };
      
      useEffect(() => {
        const filtered = companies.filter((company) => {
            const companyname = company.company_name.toLowerCase()
            return (
                (searchTerm == "" || companyname.includes(searchTerm.toLowerCase()))
            );
        });
        setdisplayedCompanies(filtered)
      }, [searchTerm])


    return (
        <div className="flex flex-col min-h-screen items-center">

            <h1 className="flex flex-row w-full items-center justify-center text-3xl font-semi m-10">
                Bedrifter
            </h1>
        
            <div className="flex flex-row w-2/3 justify-between border-4 rounded-lg px-10 py-4 space-x-8">
                <Input 
                    className="w-1/3" 
                    placeholder="Søk etter bedrift"
                    value={searchTerm}
                    onChange={handleSearchChange}
                    />
                    
                <Button className="w-1/3">
                    Ansvarlig
                </Button>

               <Link href={"newcompany"}>
               <Button className="w-full">
                        Legg til ny bedrift +
                </Button>
                </Link>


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
                    {displayedCompanies.map((company, key) => (
                        <CompanyListItem key={key} company={company}></CompanyListItem>
                    ))}
            </div>

        </div>
    )
}

export default CompanyFilter;