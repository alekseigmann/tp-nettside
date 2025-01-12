'use client'

import { Student, Tpmember } from "@/app/global"
import { User } from "@supabase/supabase-js"
import { useState } from "react"
import { Input } from "../ui/input"



type Tpmembersprops = {
    tpmembers: Tpmember[],
    students: Student[],
    user: User,
}

const TpmembersList = ({tpmembers, students, user}: Tpmembersprops) => {
    const [selectedStudent, setSelectedStudent] = useState(null)
    const [searchTerm, setSearchTerm] = useState("");


    const displauyedMembers = tpmembers.filter(member => 
        member.name.toLowerCase().includes(searchTerm.toLowerCase()))

    function addTpMember() {

    }


    return (
        <div className="flex flex-col min-h-screen items-center">
            <h1 className="flex flex-row w-full items-center justify-center text-3xl md:text-4xl lg:text-5xl font-semi m-10">
                TP Medlemmer
            </h1>

            <div className="flex flex-row w-1/3 bg-slate-300 ">
                <Input 
                    placeholder="Søk etter medlem" 
                    className=""
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>

            <div className="flex flex-col w-5/6 bg-slate-300 mt-8">
                {displauyedMembers.map((member, key) => (
                    <div className="flex flex-row justify-between">
                        {member.name}
                    </div>
                ))}
            </div>
        </div>
    )
}

export default TpmembersList;
