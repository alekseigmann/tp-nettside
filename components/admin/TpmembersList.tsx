'use client'

import { Student, Tpmember } from "@/app/global"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { createClient } from "@/utils/supabase/client"
import { User } from "@supabase/supabase-js"
import { useState } from "react"
import { Button } from "../ui/button"
import { Input } from "../ui/input"
import { number } from "zod"




type Tpmembersprops = {
    tpmembers: Tpmember[],
    students: Student[],
    user: User,
}

const TpmembersList = ({tpmembers, students, user}: Tpmembersprops) => {
    const supabase = createClient()

    const [selectedStudent, setSelectedStudent] = useState<Student>()
    
    const [studentSearch, setStudentSearch] = useState("");
    const [filteredStudents, setFilteredStudents] = useState(students);
    const [currentTpmembers, setCurrentTpmembers] = useState(tpmembers)

    const [position, setPostion] = useState("")
    const [phone, setPhone] = useState<number>()
    const [tpmail, setTpmail] = useState("")
    const positions = ["Leder","Nestleder", "IT sjef","IT", "Bedriftsjef","Bedrift", "Planleggingssjef","Planlegging", "MF sjef","MF", "Prosjektsjef", "Prosjekt", "HR"]


    const [searchTerm, setSearchTerm] = useState("");


    const displayedMembers = currentTpmembers.filter(member => 
        member.name.toLowerCase().includes(searchTerm.toLowerCase()))

    async function addTpMember() {
        if(!selectedStudent) {
            return
        }
        const newMember: Tpmember = {
            id: selectedStudent.id,
            name: selectedStudent.name,
            phone: phone,
            position: position,
            tp_mail: tpmail,       
        };

        console.log(newMember)

        const { error } = await supabase
            .from("tp_members")  
            .insert(newMember)

        if(error) {
            return error
        }

        setCurrentTpmembers((prevMembers) => [...prevMembers, newMember])
    }

    const handleSearch = (e: { target: { value: string } }) => {
        const term = e.target.value.toLowerCase();
        setStudentSearch(term);

        setSelectedStudent(null)
    
        const filtered = students.filter(student =>
          student.name.toLowerCase().includes(term)
        );
        setFilteredStudents(filtered);
      };



    return (
        <div className="flex flex-col min-h-screen items-center">
            <h1 className="flex flex-row w-full items-center justify-center text-3xl md:text-4xl lg:text-5xl font-semi m-10">
                TP Medlemmer
            </h1>

            <div className="flex flex-col w-1/3">

                {/* Mulig dette bør gjøres i en form for validering??? */}
                <div className="flex w-full flex-col items-center space-y-4 mt-8 p-4 border-2 rounded-lg">
                    <div className=" w-full">
                        <Input
                            type="text"
                            value={studentSearch}
                            onChange={handleSearch}
                            placeholder="Search for a student"
                            className="w-full px-3 py-2 border border-gray-300 rounded"
                        />
                        {(studentSearch.length != 0 && !selectedStudent) && (
                            <div className="absolute w-full bg-white border border-gray-300 rounded shadow-md max-h-60 overflow-y-auto">
                                {filteredStudents.map((student) => (
                                <div
                                    key={student.id}
                                    className="px-3 py-2 hover:bg-gray-100 cursor-pointer"
                                    onClick={() => {
                                    setSelectedStudent(student);
                                    setStudentSearch(student.name +", " + student.email); // Set the selected name in the input field
                                    }}
                                >
                                    {student.name}, {student.email}
                                </div>
                                ))}
                                {filteredStudents.length === 0 && (
                                <div className="px-3 py-2 text-gray-500">No students found</div>
                                )}
                            </div>
                        )}

                    </div>

                    <Input
                        placeholder="Tp mail"
                        onChange={e => setTpmail(e.target.value)}
                        className="flex m-8"
                    />

                    <Input
                        placeholder="Telefonummer"
                        onChange={e => setPhone(parseInt(e.target.value))}
                    />

                        <Select onValueChange={setPostion}>
                            <SelectTrigger className="w-full md:w-1/3">
                                <SelectValue placeholder="Posisjon"/>
                            </SelectTrigger>
                            <SelectContent>
                                {positions.map((position, key) => (
                                    <SelectItem key={key} value={position}>{position}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>

                    <Button onClick={addTpMember}>Legg til</Button>
                </div>

                <Input 
                    placeholder="Søk etter medlem" 
                    className="mt-8"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />


            </div>

            <div className="flex flex-col w-5/6  mt-8 space-y-4">
                {displayedMembers.map((member, key) => (
                    <div className="flex flex-row p-4 border-2 rounded-2xl">
                        <p className="w-1/4">{member.name}</p>
                        <p className="w-1/4">{member.position}</p>
                        <p className="w-1/4">{member.phone}</p>
                        <p className="w-1/4">{member.tp_mail}</p>
                    </div>
                ))}
            </div>
        </div>
    )
}

export default TpmembersList;
