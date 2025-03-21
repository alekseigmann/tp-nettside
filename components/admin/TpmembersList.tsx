"use client";

import type { Student, TPMember } from "@/app/global";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { createClient } from "@/utils/supabase/client";
import type { User } from "@supabase/supabase-js";
import { useEffect, useState } from "react";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Search, RotateCcw } from "lucide-react";

type Tpmembersprops = {
  tpmembers: TPMember[];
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
  const positions = [
    "Leder",
    "Nestleder",
    "IT sjef",
    "IT",
    "Bedriftsjef",
    "Bedrift",
    "Planleggingssjef",
    "Planlegging",
    "MF sjef",
    "MF",
    "Prosjektsjef",
    "Prosjekt",
    "HR",
  ];

  const [searchTerm, setSearchTerm] = useState("");

  const displayedMembers = currentTpmembers.filter((member) => {
    // Enhanced search to check multiple fields
    return searchTerm
      ? // Check name
        (member.name?.toLowerCase().includes(searchTerm.toLowerCase()) ??
          false) ||
          // Check position
          (member.position?.toLowerCase().includes(searchTerm.toLowerCase()) ??
            false) ||
          // Check tp_mail
          (member.tp_mail?.toLowerCase().includes(searchTerm.toLowerCase()) ??
            false) ||
          // Check phone (convert to string first)
          (member.phone?.toString().includes(searchTerm) ?? false)
      : true;
  });

  // Function to fetch students from the database
  const fetchStudents = async (query: string) => {
    if (!query) {
      setFilteredStudents([]);
      setSelectedStudent(null);
      return;
    }

    const { data, error } = await supabase
      .from("Student")
      .select("*")
      .or(`firstname.ilike.%${query}%,surname.ilike.%${query}%`)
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

    // Combine firstname and surname for TPMember name field
    const fullName = [selectedStudent.firstname, selectedStudent.surname]
      .filter(Boolean)
      .join(" ");

    const newMember = {
      id: selectedStudent.id,
      name: fullName,
      phone: phone ? Number.parseInt(phone) : null,
      position: position,
      tp_mail: tpmail,
      created_at: new Date().toISOString(),
      picture_url: null,
    };

    console.log(newMember);

    const { error } = await supabase.from("TPMember").insert(newMember);

    if (error) {
      console.error("Error adding member:", error);
      return;
    }

    setCurrentTpmembers((prevMembers) => [
      ...prevMembers,
      newMember as TPMember,
    ]);
    setSelectedStudent(null);
    setStudentSearch("");
    setTpmail("");
    setPostion("");
    setPhone("");
  };

  return (
    <div className="flex flex-col min-h-screen items-center">
      <h1 className="flex flex-row w-full items-center justify-center text-3xl md:text-4xl lg:text-5xl font-semi m-10">
        TP Medlemmer
      </h1>

      <div className="flex flex-col w-full px-4 sm:w-2/3 md:w-1/2">
        <div className="flex w-full flex-col items-center space-y-4 mt-8 p-4 border border-gray-200 rounded-lg shadow-md">
          <h1 className="text-xl font-semibold">Legg til nytt medlem</h1>
          <div className="w-full relative">
            <div className="flex items-center w-full bg-gray-50 rounded-md border border-gray-200 px-3 py-2">
              <Search className="text-gray-400 mr-2 h-5 w-5" />
              <Input
                value={studentSearch}
                onChange={(e) => setStudentSearch(e.target.value)}
                placeholder="Search for a student"
                className="border-0 bg-transparent focus-visible:ring-0 focus-visible:ring-offset-0"
              />
            </div>
            {studentSearch.length !== 0 && !selectedStudent && (
              <div className="absolute w-full bg-white border border-gray-300 rounded shadow-md max-h-60 overflow-y-auto z-10">
                {filteredStudents.map((student) => (
                  <div
                    key={student.id}
                    className="px-3 py-2 hover:bg-gray-100 cursor-pointer"
                    onClick={() => {
                      setSelectedStudent(student);
                      const fullName = [student.firstname, student.surname]
                        .filter(Boolean)
                        .join(" ");
                      setStudentSearch(`${fullName}, ${student.email}`);
                    }}
                  >
                    {[student.firstname, student.surname]
                      .filter(Boolean)
                      .join(" ")}
                    , {student.email}
                  </div>
                ))}
                {filteredStudents.length === 0 && (
                  <div className="px-3 py-2 text-gray-500">
                    No students found
                  </div>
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

        <div className="flex items-center w-full mt-8">
          <div className="flex items-center w-[400px] bg-white rounded-md border border-gray-200 px-3">
            <Search className="text-gray-400 mr-2 h-5 w-5" />
            <Input
              placeholder="Søk etter medlem"
              className="border-0 bg-transparent focus-visible:ring-0 focus-visible:ring-offset-0 h-10"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          {searchTerm && (
            <Button
              variant="outline"
              className="ml-2 bg-white border-gray-200 hover:bg-gray-50"
              onClick={() => setSearchTerm("")}
            >
              <RotateCcw className="h-4 w-4" />
            </Button>
          )}
        </div>
      </div>

      <div className="flex flex-col w-full px-2 md:px-6 mt-8 space-y-4">
        {displayedMembers.map((member, key) => (
          <div
            key={key}
            className="flex flex-col sm:flex-row p-4 border-2 rounded-2xl"
          >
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
