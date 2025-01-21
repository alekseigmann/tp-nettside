'use client'

import { Company, Jobad } from "@/app/global"
import { useState } from "react"
import { Input } from "../ui/input"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
  } from "@/components/ui/select"
import { Checkbox } from "../ui/checkbox"
import { Button } from "../ui/button"
import Link from "next/link"

type jobadsdisplayprops = {
    jobads: Jobad[]
    companies: Company[]
}

const Jobadsdisplay = ({jobads, companies}: jobadsdisplayprops) => {
    const [ searchquery, setSearchquery ] = useState("")
    const [ positiontype, setPositiontype ] = useState("")
    const [ industrytype, setIndustrytype ] = useState("")
    const [years, setYears] = useState<number[]>([]);
    const [checked, setChecked] = useState<boolean[]>([false, false, false, false, false]);

    const industry = [
        "Bygg",
        "Energi",
        "Finans",
        "Økonomi",
        "Forsikring",
        "Forskning",
        "Industri",
        "IT",
        "Konsulent",
        "Logistikk",
        "Media",
        "Offentlig",
        "Petroleum",
        "Retail",
        "Shipping"
    ]


    const displayedjobads = jobads.filter((jobad) => {
        // Check each filter condition and combine them dynamically
        const matchesPosition = positiontype ? jobad.position === positiontype : true;
        const matchesSearchQuery = searchquery ? jobad.header.toLowerCase().includes(searchquery.toLowerCase()) : true;
        const matchesIndustry = industrytype ? jobad.industry.includes(industrytype) : true;
        const matchesYear = years.length > 0 ? jobad.year_level.some((year: number) => years.includes(year)) : true;
    
        // Only include job ads that match all active filters
        return matchesPosition && matchesSearchQuery && matchesIndustry && matchesYear;
    });

    const handleyear = (year: number) => {
        if(years.includes(year)) {
            setYears(years.filter(y => y !== year))
            const updatedCheckedYears = [...checked];
            updatedCheckedYears[year - 1] = !updatedCheckedYears[year - 1];
            setChecked(updatedCheckedYears);
        }
        else {
            setYears([...years, year])
            const updatedCheckedYears = [...checked];
            updatedCheckedYears[year - 1] = !updatedCheckedYears[year - 1];
            setChecked(updatedCheckedYears);
        }
    }

    function resetFilters() {
        setPositiontype("");
        setIndustrytype("");
        setYears([]);
        setSearchquery("");
        setChecked([false, false, false, false, false]);
    }


    return(
        <div className="flex flex-col w-full min-h-screen items-center bg-tpBg">

            <div className="relative z-[10]">
                <img className="flex w-sc" src="./pagecontent/forsidebilde_hvit_lite.png" alt=""/>
                <h1 className="absolute bottom-5 left-10 text-2xl sm:text-header text-tpBlue font-semibold underline ">Stillingsannonser</h1>
            </div>

            <div className="flex flex-col items-center sm:flex-row sm:items-start w-full mt-20">

                <div className="flex flex-col w-4/5 sm:w-1/4 sm:ml-8 py-8 px-8 border border-tpBlue rounded-lg bg-white shadow-md space-y-8">
                    <Input onChange={e => setSearchquery(e.target.value)} value={searchquery} placeholder="Søk..."></Input>

                    <div className="flex flex-col items-center">
                        <h1 className="text-lg font-semibold mb-2">Stillingstype</h1>
                        <Select onValueChange={setPositiontype}>
                            <SelectTrigger className="text-sm lg:text-lg">
                                <SelectValue placeholder="Alle stillingstitler">{positiontype || "Velg stillingstype"}</SelectValue>
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value={"Fast stilling"}>Fast stilling</SelectItem>
                                <SelectItem value={"Deltid"}>Deltid</SelectItem>
                                <SelectItem value={"Internship"}>Internship</SelectItem>
                                <SelectItem value={"Trainee"}>Trainee</SelectItem>
                                <SelectItem value={"Annet"}>Annet</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="flex flex-col items-center">
                        <h1 className="text-lg font-semibold mb-2">Årstrinn</h1>
                        <div className="flex flex-row sm:flex-col xl:flex-row text-lg xl:space-x-2">

                            <div className="flex flex-row items-start space-x-2">
                                <div className="flex flex-row items-center justify-center space-x-2">
                                    <Checkbox checked={checked[0]} onClick={e => handleyear(1)} className="w-6 h-6 sm:w-4 sm:h-4 lg:w-6 lg:h-6 rounded-full"></Checkbox>
                                    <p>1.</p>
                                </div>
                                <div className="flex flex-row items-center justify-center space-x-2">
                                    <Checkbox checked={checked[1]} onClick={e => handleyear(2)} className="w-6 h-6 sm:w-4 sm:h-4 lg:w-6 lg:h-6 rounded-full"></Checkbox>
                                    <p>2.</p>
                                </div>
                                <div className="flex flex-row items-center justify-center space-x-2">
                                    <Checkbox checked={checked[2]} onClick={e => handleyear(3)} className="w-6 h-6 sm:w-4 sm:h-4 lg:w-6 lg:h-6 rounded-full"></Checkbox>
                                    <p>3.</p>
                                </div>
                            </div>

                            <div className="flex flex-row items-start space-x-2">
                                <div className="flex flex-row items-center justify-center space-x-2">
                                    <Checkbox checked={checked[3]} onClick={e => handleyear(4)} className="w-6 h-6 sm:w-4 sm:h-4 lg:w-6 lg:h-6 rounded-full"></Checkbox>
                                    <p>4.</p>
                                </div>
                                <div className="flex flex-row items-center justify-center space-x-2">
                                    <Checkbox checked={checked[4]} onClick={e => handleyear(5)} className="w-6 h-6 sm:w-4 sm:h-4 lg:w-6 lg:h-6 rounded-full"></Checkbox>
                                    <p>5.</p>
                                </div>                                
                            </div>
                            
                        </div>
                    </div>

                    <div className="flex flex-col items-center">
                        <h1 className="text-lg font-semibold mb-2">Bransje</h1>
                        <Select onValueChange={setIndustrytype}>
                            <SelectTrigger className="text-sm lg:text-lg">
                                <SelectValue placeholder="Alle bransjer">{industrytype || "Velg bransje"}</SelectValue>
                            </SelectTrigger>
                            <SelectContent>
                                {industry.map((industry) => (
                                    <SelectItem key={industry} value={industry}>{industry}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    <Button onClick={resetFilters} className="hover:bg-tpPink font-semibold">Nullstill filtre</Button>
                </div>

                <div className="flex flex-col w-4/5 mx-8 space-y-8">
                    {displayedjobads.map(jobad => {
                        const formattedDeadline = new Date(jobad.deadline)
                            .toLocaleDateString("no-NO", {
                                day: "2-digit",
                                month: "2-digit",
                                year: "numeric",
                            });
                        const companyurl = companies.find(company => company.org_number === jobad.company)?.logo_url;
                        return (
                            <Link className="flex flex-row w-full border border-tpBlue mt-8 sm:mt-0 rounded-lg md:h-40 sm:h-44 h-52 py-2 px-4 bg-white shadow-md hover:shadow-xl" key={jobad.id} href={`/jobads/${jobad.id}`}>
                                <div className="flex flex-col justify-center w-2/5 lg:w-1/5 p-4 bg-white">
                                    <img src={companyurl} className="lg:w-32 w-20" alt="" />
                                </div>
                                <div className="flex flex-col w-4/5 justify-center lg:w-full lg:flex-row ">
                                    <div className="flex flex-col w-full lg:w-3/5 justify-center">
                                        <p>{jobad.position} | {jobad.location}</p>
                                        <h1 className="font-semibold lg:text-xl md:text-lg sm:text-md mb-4">{jobad.header}</h1>
                                    </div>
                                    <div className="flex flex-col w-full lg:w-1/5 lg:items-center justify-center">
                                        <p>Søknadsfrist: {formattedDeadline}</p>
                                    </div>
                                </div>
                            </Link>
                        );
                    })}
                </div>
            </div>
        </div>
    )
}

export default Jobadsdisplay