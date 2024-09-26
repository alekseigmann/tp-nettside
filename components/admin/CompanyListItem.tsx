'use client'

import { Company } from "@/app/global"
import { Textarea } from "../ui/textarea"
import Link from "next/link"



type companylistitemprops = {
    company: Company
}


const CompanyListItem = ({company}: companylistitemprops) => {


    return (
        <div className="flex flex-row border-2 rounded-md w-5/6 m-2">
            <div className="flex flex-row items-center justify-center w-1/5 border-r-4 py-8 h-full hover:bg-slate-200 bg-slate-100 hover:cursor-pointer">
                <Link href={"/admin_dashboard"}>
                    <h1 className="font-medium">{company.company_name}</h1>
                </Link>
            </div>
            <div className="flex flex-row items-center justify-center w-1/5 border-r-4 py-8 h-full">
                <h1 className="font-medium">{company.contact_person}</h1>
            </div>
            <div className="flex flex-row items-center justify-center w-1/5 border-r-4 py-8 h-full">
                <h1 className="font-medium">Ingen kommentarer</h1>
            </div>
            <div className="flex flex-row items-center justify-center w-1/5 border-r-4 py-4 h-full">
                <Textarea></Textarea>
            </div>
            <div className="flex flex-row items-center justify-center w-1/5 py-8 h-full">
                <h1 className="font-medium">...</h1>
            </div>
        </div>
    )
}

export default CompanyListItem;
