'use client'

import { Company, Tpmember } from "@/app/global";
import { Input } from "../ui/input";
import { Button } from "../ui/button";
import { useEffect, useState } from "react";
import CompanyListItem from "./CompanyListItem";
import Link from "next/link";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
  } from "@/components/ui/select"
import Tpmembers from "@/app/admin_dashboard/tpmembers/page";
import router from "next/router";


type companylistitemprops = {
    companies: Company[],
    tpmembers: Tpmember[]
}


const CompanyFilter = ({companies, tpmembers}: companylistitemprops) => {
    const [searchTerm, setSearchTerm] = useState("");
    const [selectedResponsible, setSelectedResponsible] = useState("")

    const filteredcompanies = companies.filter(company => 
        company.company_name.toLowerCase().includes(searchTerm.toLowerCase()) && 
        (selectedResponsible === "" || company.responsible === selectedResponsible))


    return (
        <div className="flex flex-col min-h-screen items-center">

            <h1 className="flex flex-row w-full items-center justify-center text-3xl md:text-4xl lg:text-5xl font-semi m-10">
                Bedrifter
            </h1>
        
            <div className="flex flex-col md:flex-row space-y-4 w-2/3 justify-between items-center border-4 rounded-lg px-8 pb-4 md:space-x-8">
                <Input 
                    className="w-full md:w-1/3 mt-4" 
                    placeholder="Søk bedrift..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    />
                    
                
                <Select onValueChange={setSelectedResponsible}>
                    <SelectTrigger className="w-full md:w-1/3">
                        <SelectValue placeholder="Ansvarlig"/>
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem key={"alle"} value={"alle"}>Alle</SelectItem>
                        {tpmembers.map(member => (
                            <SelectItem key={member.id} value={member.id}>{member.name}</SelectItem>
                        ))}
                    </SelectContent>
                </Select>

               <Link className=" flex justify-center w-full md:w-1/3" href={"newcompany"}>
                    <Button >
                        Legg til ny bedrift +
                    </Button>
                </Link>

            
            </div>


            <div className="flex flex-col items-center justify-center w-full mt-10">
                    {filteredcompanies.map((company, key) => (
                        <CompanyListItem key={key} company={company} responsible={tpmembers.find((member) => member.id === company.responsible)?.name}></CompanyListItem>
                    ))}
            </div>

        </div>
    )
}

export default CompanyFilter;