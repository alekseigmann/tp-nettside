"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Shield, UserCog, Users } from "lucide-react";
import useGroups from "@/hooks/useGroups";
import useAdminUsers from "@/hooks/useAdminUsers";
import { StudentsDataTable } from "@/components/admin/users/StudentsDataTable";
import { AdminsDataTable } from "@/components/admin/users/AdminsDataTable";
import { AddAdminDialog } from "@/components/admin/users/AddAdminDialog";
import { RemoveAdminDialog } from "@/components/admin/users/RemoveAdminDialog";

export default function AdminUsersPage() {
  const router = useRouter();

  // Use the custom hook for admin users functionality
  const {
    students,
    adminStudents,
    searchTerm,
    setSearchTerm,
    selectedYear,
    setSelectedYear,
    selectedStudyProgram,
    setSelectedStudyProgram,
    selectedStudent,
    setSelectedStudent,
    selectedPosition,
    setSelectedPosition,
    loading,
    isAuthorized,
    studentInternalRoles,
    activeTab,
    setActiveTab,
    isAddDialogOpen,
    setIsAddDialogOpen,
    studentToRemove,
    setStudentToRemove,
    isRemoveDialogOpen,
    setIsRemoveDialogOpen,
    studyPrograms,
    setStudyPrograms,
    handleAddAdmin,
    handleRemoveAdmin,
    handleUpdatePosition,
    resetFilters,
    getDisplayedStudents,
  } = useAdminUsers();

  // Fetch study programs using the useGroups hook
  const { getStudyPrograms } = useGroups();
  const { data: studyProgramsData, isLoading: programsLoading } =
    getStudyPrograms();

  useEffect(() => {
    if (studyProgramsData) {
      setStudyPrograms(studyProgramsData);
    }
  }, [studyProgramsData, setStudyPrograms]);

  // Filter configuration for the toolbar
  const filterConfig = [
    {
      id: "year",
      label: "Årstrinn",
      value: selectedYear,
      setValue: setSelectedYear,
      options: [
        { value: "all", label: "Alle årstrinn" },
        { value: "1", label: "1. årstrinn" },
        { value: "2", label: "2. årstrinn" },
        { value: "3", label: "3. årstrinn" },
        { value: "4", label: "4. årstrinn" },
        { value: "5", label: "5. årstrinn" },
      ],
    },
    {
      id: "studyProgram",
      label: "Studieprogram",
      value: selectedStudyProgram,
      setValue: setSelectedStudyProgram,
      options: [
        { value: "all", label: "Alle studieprogrammer" },
        ...(studyPrograms?.map((program) => ({
          value: program.id.toString(),
          label: program.name,
        })) || []),
      ],
    },
  ];

  return (
    <div className="container mx-auto py-10 px-4">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold">Administrer brukere</h1>
          <p className="text-muted-foreground">
            Administrer studenter og administratorer
          </p>
        </div>
        {activeTab === "studenter" && (
          <Button
            onClick={() => setIsAddDialogOpen(true)}
            className="bg-tpBlue hover:bg-tpBlue/90"
          >
            <UserCog className="mr-2 h-4 w-4" /> Legg til administrator
          </Button>
        )}
      </div>

      <Tabs
        defaultValue="studenter"
        value={activeTab}
        onValueChange={setActiveTab}
        className="mb-8"
      >
        <TabsList className="grid w-full md:w-[400px] grid-cols-2">
          <TabsTrigger
            value="studenter"
            className="data-[state=active]:bg-tpBlue data-[state=active]:text-white"
          >
            <Users className="mr-2 h-4 w-4" /> Studenter
          </TabsTrigger>
          <TabsTrigger
            value="admins"
            className="data-[state=active]:bg-tpBlue data-[state=active]:text-white"
          >
            <Shield className="mr-2 h-4 w-4" /> Administratorer
          </TabsTrigger>
        </TabsList>

        <TabsContent value="studenter" className="mt-6">
          <div>
            <div className="mb-4">
              <h2 className="text-2xl font-bold">Studenter</h2>
              <p className="text-muted-foreground">
                Oversikt over alle registrerte studenter
              </p>
            </div>
            <StudentsDataTable
              students={getDisplayedStudents()}
              searchTerm={searchTerm}
              setSearchTerm={setSearchTerm}
              filterConfig={filterConfig}
              resetFilters={resetFilters}
              studyPrograms={studyPrograms}
              onRowClick={(student) =>
                router.push(`/admin/users/${student.id}`)
              }
            />
          </div>
        </TabsContent>

        <TabsContent value="admins" className="mt-6">
          <div>
            <div className="mb-4">
              <h2 className="text-2xl font-bold">Administratorer</h2>
              <p className="text-muted-foreground">
                Oversikt over alle administratorer
              </p>
            </div>
            <AdminsDataTable
              students={getDisplayedStudents()}
              internalRoles={studentInternalRoles}
              onUpdatePosition={handleUpdatePosition}
              onRemoveAdmin={setStudentToRemove}
              setRemoveDialogOpen={setIsRemoveDialogOpen}
              searchTerm={searchTerm}
              setSearchTerm={setSearchTerm}
              filterConfig={filterConfig}
              resetFilters={resetFilters}
              studyPrograms={studyPrograms}
              onRowClick={(student) =>
                router.push(`/admin/users/${student.id}`)
              }
            />
          </div>
        </TabsContent>
      </Tabs>

      {/* Add Admin Dialog */}
      <AddAdminDialog
        open={isAddDialogOpen}
        onOpenChange={setIsAddDialogOpen}
        students={students}
        adminStudents={adminStudents}
        selectedStudent={selectedStudent}
        setSelectedStudent={setSelectedStudent}
        selectedPosition={selectedPosition}
        setSelectedPosition={setSelectedPosition}
        onAddAdmin={handleAddAdmin}
      />

      {/* Remove Admin Confirmation */}
      <RemoveAdminDialog
        open={isRemoveDialogOpen}
        onOpenChange={setIsRemoveDialogOpen}
        studentToRemove={studentToRemove}
        onRemoveAdmin={handleRemoveAdmin}
      />
    </div>
  );
}
