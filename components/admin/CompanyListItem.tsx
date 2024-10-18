'use client'

import { Company } from "@/app/global"
import { Textarea } from "../ui/textarea"
import Link from "next/link"
import router from "next/router"
import { useEffect } from "react"



type companylistitemprops = {
    company: Company,
    responsible: String,
}


const CompanyListItem = ({company, responsible}: companylistitemprops) => {

    const handleCompanyClick = (companyId: string) => {
        router.push(`/admin_dashboard/company/${companyId}`); // Navigate to the new page with company.id
        };

        useEffect

    return (
        <Link className="flex flex-col sm:flex-row lg:flex-row xl:flex-row hover:shadow-xl 2xl:flex-row border-2 rounded-md w-5/6 m-4 shadow-lg" href={`/admin_dashboard/companies/${encodeURIComponent(company.org_number)}`}>

            {/* <Link className="flex flex-row items-center justify-center w-1/5 border-r-4 py-8 h-full hover:bg-slate-200 bg-slate-100 hover:cursor-pointer" href={`/admin_dashboard/companies/${encodeURIComponent(company.company_name)}`}>
                <h1 className="font-medium">{company.company_name}</h1>  
            </Link>

            <div className="flex flex-row items-center justify-center w-1/5 border-r-4 py-8 h-full">
                <h1 className="font-medium hidden md:block">{company.contact_person}</h1>
                <h1 className="font-medium md:hidden">-</h1>
            </div>

            <div className="flex flex-row items-center justify-center w-1/5 border-r-4 py-8 h-full">
                <h1 className="font-medium hidden md:block">Ingen kommentarer</h1>
                <h1 className="font-medium md:hidden">-</h1>
            </div>

            <div className="flex flex-row items-center justify-center w-1/5 border-r-4 py-4 h-full">
                <Textarea></Textarea>
            </div>

            <div className="flex flex-row items-center justify-center w-1/5 py-8 h-full">
                <h1 className="font-medium">...</h1>
            </div> */}


            <h1 className="font-semibold text-lg md:text-2xl md:m-8 lg:text-3xl m-4 ">{company.company_name}</h1>

            <div className="flex flex-row justify-between w-full sm:ml-10">

                {/* Responsible tp and last comment */}
                <div className="flex flex-col m-4 md:m-8">
                    <p className="font-medium text-md md:text-lg lg:text-2xl">Ansvarlig:</p>
                    <p className="text-sm md:text-md lg:text-xl ml-1">{responsible}</p>

                    <p className="font-medium text-md md:text-lg lg:text-2xl mt-2">Siste kommentar:</p>
                    <p className="text-sm md:text-md lg:text-xl text-muted-foreground border-2 rounded-md">Møte avtalt neste uke med...</p>
                </div>

                {/* Last contact person added and the date */}
                <div className="flex flex-col mr-12 mt-4 md:mr-16 md:mt-8">
                    <p className="font-medium text-md md:text-lg lg:text-2xl">Kontaktperson:</p>
                    <p className="text-sm md:text-md lg:text-xl ml-1">TBA...</p>
                </div>

            </div>
        </Link>
    )
}

export default CompanyListItem;
