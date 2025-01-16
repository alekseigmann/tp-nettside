'use client';

import { Student, Tpmember } from "@/app/global";
import { createClient } from "@/utils/supabase/client";
import { User } from "@supabase/supabase-js";
import { useEffect, useState } from "react";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

type Tpmembersprops = {
    tpmembers: Tpmember[];
    students: Student[];
    user: User;
};

const TpmembersList = ({ tpmembers, students, user }: Tpmembersprops) => {
    const supabase = createClient();

    const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
    const [studentSearch, setStudentSearch] = useState("");
    const [filteredStudents, setFilteredStudents] = useState<Student[]>([]);
    const [currentTpmembers, setCurrentTpmembers] = useState(tpmembers);

    const [position, setPostion] = useState("");
    const [phone, setPhone] = useState("");
    const [tpmail, setTpmail] = useState("");
    const positions = ["Leder", "Nestleder", "IT sjef", "IT", "Bedriftsjef", "Bedrift", "Planleggingssjef", "Planlegging", "MF sjef", "MF", "Prosjektsjef", "Prosjekt", "HR"];

    const [searchTerm, setSearchTerm] = useState("");

    const displayedMembers = currentTpmembers.filter((member) =>
        member.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    // Function to fetch students from the database
    const fetchStudents = async (query: string) => {
        if (!query) {
            setFilteredStudents([]);
            setSelectedStudent(null)
            return;
        }

        const { data, error } = await supabase
            .from("students") 
            .select("*")
            .ilike("name", `%${query}%`)
            .limit(5); 

        if (error) {
            console.error("Error fetching students:", error);
            setFilteredStudents([]);
        } else {
            setFilteredStudents(data || []);
        }
    };

    useEffect(() => {
        const timeout = setTimeout(() => {
            fetchStudents(studentSearch);
        }, 300); // 300ms debounce delay

        return () => clearTimeout(timeout);
    }, [studentSearch]);

    // Add new TP member to the database
    const addTpMember = async () => {
        if (!selectedStudent) return;

        const newMember: Tpmember = {
            id: selectedStudent.id,
            name: selectedStudent.name,
            phone: parseInt(phone),
            position: position,
            tp_mail: tpmail,
        };

        console.log(newMember);

        const { error } = await supabase.from("tp_members").insert(newMember);

        if (error) {
            console.error("Error adding member:", error);
            return;
        }

        setCurrentTpmembers((prevMembers) => [...prevMembers, newMember]);
        setSelectedStudent(null)
        setStudentSearch("")
        setTpmail("")
        setPostion("")
        setPhone("")
    };

    return (
        <div className="flex flex-col min-h-screen items-center">
            <h1 className="flex flex-row w-full items-center justify-center text-3xl md:text-4xl lg:text-5xl font-semi m-10">
                TP Medlemmer
            </h1>

            <div className="flex flex-col w-full px-4 sm:w-2/3 md:w-1/2">
                <div className="flex w-full flex-col items-center space-y-4 mt-8 p-4 border-2 rounded-lg">
                    <h1>Legg til nytt medlem: </h1>
                    <div className="w-full relative">
                        <Input
                            value={studentSearch}
                            onChange={(e) => setStudentSearch(e.target.value)}
                            placeholder="Search for a student"
                            className="w-full px-3 py-2"
                        />
                        {(studentSearch.length !== 0 && !selectedStudent) && (
                            <div className="absolute w-full bg-white border border-gray-300 rounded shadow-md max-h-60 overflow-y-auto">
                                {filteredStudents.map((student) => (
                                    <div
                                        key={student.id}
                                        className="px-3 py-2 hover:bg-gray-100 cursor-pointer"
                                        onClick={() => {
                                            setSelectedStudent(student);
                                            setStudentSearch(student.name + ", " + student.email);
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
                        value={tpmail}
                        placeholder="Tp mail"
                        onChange={(e) => setTpmail(e.target.value)}
                        className="flex m-8"
                    />

                    <Input
                        value={phone}
                        placeholder="Telefonnummer"
                        onChange={(e) => setPhone(e.target.value)}
                    />

                    <div className="flex flex-row w-full items-center justify-center space-x-8">
                        <Select value={position} onValueChange={setPostion}>
                            <SelectTrigger className="w-full md:w-1/3">
                                <SelectValue placeholder="Posisjon" />
                            </SelectTrigger>
                            <SelectContent>
                                {positions.map((position, key) => (
                                    <SelectItem key={key} value={position}>
                                        {position}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>

                        <Button onClick={addTpMember}>Legg til</Button>
                    </div>
                </div>

                <Input
                    placeholder="Søk etter medlem"
                    className="mt-8"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>

            <div className="flex flex-col w-full px-2 md:px-6 mt-8 space-y-4">
                {displayedMembers.map((member, key) => (
                    <div key={key} className="flex flex-col sm:flex-row p-4 border-2 rounded-2xl">
                        <p className="w-full sm:w-1/4 lg:w-1/4">{member.name}</p>
                        <p className="w-full sm:w-1/6 lg:w-1/4">{member.position}</p>
                        <p className="w-full sm:w-1/6 lg:">{member.phone}</p>
                        <p className="w-full sm:w-1/3 lg:w-1/3">{member.tp_mail}</p>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default TpmembersList;
