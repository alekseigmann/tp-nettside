'use client'

import { Jobad } from "@/app/global"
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

type jobadsdisplayprops = {
    jobads: Jobad[]
}

const Jobadsdisplay = ({jobads}: jobadsdisplayprops) => {
    const [ searchquery, setSearchquery ] = useState("")
    const [ positiontype, setPositiontype ] = useState("")
    const [ industrytype, setIndustrytype ] = useState("")
    const [years, setYears] = useState<number[]>([]);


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
        }
        else {
            setYears([...years, year])
        }
    }


    return(
        <div className="flex flex-col w-full min-h-screen items-center bg-tpBg">

            <div className="relative z-[10]">
                <img className="flex w-sc" src="./pagecontent/forsidebilde_hvit_lite.png" alt=""/>
                <h1 className="absolute bottom-5 left-10 text-header text-tpBlue font-semibold underline ">Stillingsannonser</h1>
            </div>

            <div className="flex flex-row w-full mt-20">
                <div className="flex flex-col w-1/5 ml-16 py-8 px-10 border shadow-sm rounded-xl bg-white space-y-8">
                    <Input placeholder="Søk..."></Input>

                    <div>
                        <h1 className="text-lg font-semibold mb-2">Stillingstype</h1>
                        <Select onValueChange={setPositiontype}>
                            <SelectTrigger>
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

                    <div className="flex flex-col">
                        <h1 className="text-lg font-semibold mb-2">Årstrinn</h1>
                        <div className="flex flex-row text-lg space-x-4">
                            <div className="flex flex-row items-center justify-center space-x-2">
                                <Checkbox onClick={e => handleyear(1)} className="w-6 h-6 rounded-full"></Checkbox>
                                <p>1.</p>
                            </div>
                            <div className="flex flex-row items-center justify-center space-x-2">
                                <Checkbox onClick={e => handleyear(2)} className="w-6 h-6 rounded-full"></Checkbox>
                                <p>2.</p>
                            </div>
                            <div className="flex flex-row items-center justify-center space-x-2">
                                <Checkbox onClick={e => handleyear(3)} className="w-6 h-6 rounded-full"></Checkbox>
                                <p>3.</p>
                            </div>
                            <div className="flex flex-row items-center justify-center space-x-2">
                                <Checkbox onClick={e => handleyear(4)} className="w-6 h-6 rounded-full"></Checkbox>
                                <p>4.</p>
                            </div>
                            <div className="flex flex-row items-center justify-center space-x-2">
                                <Checkbox onClick={e => handleyear(5)} className="w-6 h-6 rounded-full"></Checkbox>
                                <p>5.</p>
                            </div>
                        </div>
                    </div>

                    <div>
                        <h1 className="text-lg font-semibold mb-2">Bransje</h1>
                        <Select onValueChange={setIndustrytype}>
                            <SelectTrigger>
                                <SelectValue placeholder="Alle bransjer">{industrytype || "Velg bransje"}</SelectValue>
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value={"IT"}>IT</SelectItem>
                                <SelectItem value={"Engineering"}>Engineering</SelectItem>
                                <SelectItem value={"Helse"}>Helse</SelectItem>
                                <SelectItem value={"Økonomi"}>Økonomi</SelectItem>
                                <SelectItem value={"Annet"}>Annet</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </div>

                {displayedjobads.map(jobad => {
                    const formattedDeadline = new Date(jobad.deadline)
                        .toLocaleDateString("no-NO", {
                            day: "2-digit",
                            month: "2-digit",
                            year: "numeric",
                        });

                    return (
                        <div className="flex flex-row w-full m-8 border py-4 px-8 bg-white" key={jobad.id}>
                            <div className="flex flex-col w-1/3">
                                <p>{jobad.position} | {jobad.location}</p>
                                <h1>{jobad.header}</h1>
                                <p>Søknadsfrist: {formattedDeadline}</p>
                            </div>
                            <div className="flex flex-col w-1/3"></div>
                            <div className="flex flex-col w-1/3"></div>
                        </div>
                    );
                })}
            </div>
        </div>
    )
}

export default Jobadsdisplay