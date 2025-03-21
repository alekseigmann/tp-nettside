import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Search, X } from "lucide-react";
import { INTERNAL_ROLES } from "./AdminsDataTable";
import React from "react";

interface AddAdminDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  students: any[];
  adminStudents?: any[];
  selectedStudent: string | null;
  setSelectedStudent: (studentId: string | null) => void;
  selectedPosition: string | null;
  setSelectedPosition: (position: string | null) => void;
  onAddAdmin: () => Promise<void>;
  isLoading?: boolean;
}

export function AddAdminDialog({
  open,
  onOpenChange,
  students,
  adminStudents = [],
  selectedStudent,
  setSelectedStudent,
  selectedPosition,
  setSelectedPosition,
  onAddAdmin,
  isLoading = false,
}: AddAdminDialogProps) {
  const [studentSearchInput, setStudentSearchInput] = useState("");
  const [filteredStudentsForAdmin, setFilteredStudentsForAdmin] = useState<
    any[]
  >([]);

  // Reference to the search input
  const searchInputRef = React.useRef<HTMLInputElement>(null);

  // Focus the search input when the dialog opens
  useEffect(() => {
    if (open && searchInputRef.current) {
      // Short timeout to ensure DOM is ready
      setTimeout(() => {
        searchInputRef.current?.focus();
      }, 100);
    }
  }, [open]);

  // Reset search and selection when dialog closes
  useEffect(() => {
    if (!open) {
      setStudentSearchInput("");
      setSelectedStudent(null);
    }
  }, [open, setSelectedStudent]);

  // Filter students based on search input
  useEffect(() => {
    const timeout = setTimeout(() => {
      if (!studentSearchInput) {
        setFilteredStudentsForAdmin([]);
        return;
      }

      // Filter from the existing students array
      const filtered = students
        .filter(
          (student) =>
            // Only show non-admin students
            !adminStudents.some((admin) => admin.id === student.id) &&
            // Search in firstname, surname, and email
            (student.firstname
              ?.toLowerCase()
              .includes(studentSearchInput.toLowerCase()) ||
              student.surname
                ?.toLowerCase()
                .includes(studentSearchInput.toLowerCase()) ||
              student.email
                ?.toLowerCase()
                .includes(studentSearchInput.toLowerCase()))
        )
        .slice(0, 5); // Limit to 5 results

      setFilteredStudentsForAdmin(filtered);
    }, 300); // 300ms debounce

    return () => clearTimeout(timeout);
  }, [studentSearchInput, students, adminStudents]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Legg til administrator</DialogTitle>
          <DialogDescription>
            Gi en student administrator-rettigheter
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="student">Student</Label>
            <div className="w-full relative">
              <div className="flex items-center w-full bg-gray-50 rounded-md border border-gray-200 px-3 py-2">
                <Search className="text-gray-400 mr-2 h-5 w-5" />
                <Input
                  value={studentSearchInput}
                  onChange={(e) => setStudentSearchInput(e.target.value)}
                  placeholder="Søk etter student"
                  className="border-0 bg-transparent focus-visible:ring-0 focus-visible:ring-offset-0"
                  ref={searchInputRef}
                />
              </div>
              {studentSearchInput.length !== 0 && !selectedStudent && (
                <div className="absolute w-full bg-white border border-gray-300 rounded shadow-md max-h-60 overflow-y-auto z-10">
                  {filteredStudentsForAdmin.map((student) => (
                    <div
                      key={student.id}
                      className="px-3 py-2 hover:bg-gray-100 cursor-pointer"
                      onClick={() => {
                        setSelectedStudent(student.id);
                        const fullName = [student.firstname, student.surname]
                          .filter(Boolean)
                          .join(" ");
                        setStudentSearchInput(`${fullName}, ${student.email}`);
                      }}
                    >
                      {[student.firstname, student.surname]
                        .filter(Boolean)
                        .join(" ")}
                      , {student.email}
                    </div>
                  ))}
                  {filteredStudentsForAdmin.length === 0 && (
                    <div className="px-3 py-2 text-gray-500">
                      Ingen studenter funnet
                    </div>
                  )}
                </div>
              )}
            </div>
            {selectedStudent && (
              <Button
                variant="outline"
                size="sm"
                className="mt-2"
                onClick={() => {
                  setSelectedStudent(null);
                  setStudentSearchInput("");
                }}
              >
                <X className="h-4 w-4 mr-2" />
                Fjern valgt student
              </Button>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="position">Posisjon (valgfritt)</Label>
            <Select
              value={selectedPosition || ""}
              onValueChange={setSelectedPosition}
            >
              <SelectTrigger id="position">
                <SelectValue placeholder="Velg posisjon" />
              </SelectTrigger>
              <SelectContent>
                {INTERNAL_ROLES.map((role) => (
                  <SelectItem key={role} value={role}>
                    {role}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isLoading}
          >
            Avbryt
          </Button>
          <Button onClick={onAddAdmin} disabled={isLoading || !selectedStudent}>
            {isLoading ? "Legger til..." : "Legg til"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
