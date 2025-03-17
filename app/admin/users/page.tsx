"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Shield, UserCog, Users } from "lucide-react";
import useGroups from "@/hooks/useGroups";
import { StudentsDataTable } from "@/components/admin/users/StudentsDataTable";
import {
  AdminsDataTable,
  InternalRole,
} from "@/components/admin/users/AdminsDataTable";
import { AddAdminDialog } from "@/components/admin/users/AddAdminDialog";
import { RemoveAdminDialog } from "@/components/admin/users/RemoveAdminDialog";
import { trpc } from "@/server/api/trpc/client";
import { toast } from "sonner";
import { createClient } from "@/utils/supabase/client";

export default function AdminUsersPage() {
  const router = useRouter();
  const supabase = createClient();

  // State variables (moved from useAdminUsers)
  const [students, setStudents] = useState<any[]>([]);
  const [adminStudents, setAdminStudents] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedYear, setSelectedYear] = useState<string>("all");
  const [selectedStudyProgram, setSelectedStudyProgram] =
    useState<string>("all");
  const [selectedStudent, setSelectedStudent] = useState<string | null>(null);
  const [selectedPosition, setSelectedPosition] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [studentInternalRoles, setStudentInternalRoles] = useState<
    Record<string, InternalRole | null>
  >({});
  const [activeTab, setActiveTab] = useState("studenter");
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [studentToRemove, setStudentToRemove] = useState<any | null>(null);
  const [isRemoveDialogOpen, setIsRemoveDialogOpen] = useState(false);
  const [studyPrograms, setStudyPrograms] = useState<any[]>([]);

  // Use tRPC hooks
  const allStudentsQuery = trpc.students.getAll.useQuery(undefined, {
    enabled: isAuthorized,
  });

  const adminStudentsQuery = trpc.students.getAdminStudents.useQuery(
    undefined,
    {
      enabled: isAuthorized,
    }
  );

  // Check if user is admin
  useEffect(() => {
    const checkAdmin = async () => {
      try {
        // Check if user has admin role
        const { data: session } = await supabase.auth.getSession();
        if (!session?.session?.user) {
          router.push("/");
          return;
        }

        const { data: userRoles } = await supabase
          .from("user_roles")
          .select("role")
          .eq("id", session.session.user.id)
          .eq("role", "admin");

        if (!userRoles || userRoles.length === 0) {
          router.push("/");
          return;
        }

        setIsAuthorized(true);
      } catch (error) {
        console.error("Error checking admin status:", error);
        router.push("/");
      }
    };

    checkAdmin();
  }, [router, supabase]);

  // Update state when queries complete
  useEffect(() => {
    if (allStudentsQuery.data) {
      setStudents(allStudentsQuery.data || []);
    }

    if (adminStudentsQuery.data) {
      console.log(
        "Received adminStudentsQuery data:",
        adminStudentsQuery.data.length
      );
      setAdminStudents(adminStudentsQuery.data || []);

      // Extract internal roles from the admin students data
      const roles: Record<string, InternalRole | null> = {};

      adminStudentsQuery.data.forEach((admin) => {
        if (admin.internal_role) {
          roles[admin.id] = admin.internal_role as InternalRole;
        } else {
          roles[admin.id] = null;
        }
      });

      setStudentInternalRoles(roles);
    }

    if (allStudentsQuery.isLoading || adminStudentsQuery.isLoading) {
      setLoading(true);
    } else {
      setLoading(false);
    }
  }, [
    allStudentsQuery.data,
    adminStudentsQuery.data,
    allStudentsQuery.isLoading,
    adminStudentsQuery.isLoading,
  ]);

  // Sync internal roles with admin roles
  const syncInternalRolesWithAdminRoles = async () => {
    try {
      // 1. Get all users with internal roles
      const { data: internalRoleUsers, error: internalError } = await supabase
        .from("internal_roles")
        .select("student_id, role");

      if (internalError) {
        console.error("Error fetching internal roles:", internalError);
        return;
      }

      // 2. Get all users with admin roles
      const { data: adminUsers, error: adminError } = await supabase
        .from("user_roles")
        .select("id")
        .eq("role", "admin");

      if (adminError) {
        console.error("Error fetching admin users:", adminError);
        return;
      }

      // 3. Find users with internal roles but no admin role
      const adminIds = adminUsers?.map((user) => user.id) || [];
      const missingAdminUsers =
        internalRoleUsers?.filter(
          (user) => !adminIds.includes(user.student_id)
        ) || [];

      console.log("Users missing admin role:", missingAdminUsers);

      // 4. Add admin role for these users
      if (missingAdminUsers.length > 0) {
        const inserts = missingAdminUsers.map((user) => ({
          id: user.student_id,
          role: "admin",
        }));

        const { error } = await supabase.from("user_roles").upsert(inserts);

        if (error) {
          console.error("Error adding missing admin roles:", error);
        } else {
          console.log(`Added admin role to ${missingAdminUsers.length} users`);
          // Refetch admin data
          adminStudentsQuery.refetch();
        }
      }
    } catch (error) {
      console.error("Error synchronizing roles:", error);
    }
  };

  // Use effect to synchronize roles when component mounts
  useEffect(() => {
    if (isAuthorized) {
      syncInternalRolesWithAdminRoles();
    }
  }, [isAuthorized]);

  const handleAddAdmin = async () => {
    if (!selectedStudent) {
      toast.error("Velg en student først");
      return;
    }

    try {
      // Add admin role to user
      const { error } = await supabase
        .from("user_roles")
        .insert({ id: selectedStudent, role: "admin" });

      if (error) {
        console.error("Error adding admin role:", error);
        toast.error(`Kunne ikke legge til admin-rettigheter: ${error.message}`);
        return;
      }

      // Add internal role if selected
      if (selectedPosition) {
        console.log("Adding internal role:", {
          student_id: selectedStudent,
          role: selectedPosition,
        });

        const { error: roleError, data } = await supabase
          .from("internal_roles")
          .upsert({
            student_id: selectedStudent,
            role: selectedPosition as InternalRole,
          })
          .select();

        console.log("Internal role response:", { data, error: roleError });

        if (roleError) {
          console.error("Error setting internal role:", roleError);
          toast.error(`Kunne ikke sette intern rolle: ${roleError.message}`);
          return;
        }
      }

      toast.success("Admin-rettigheter lagt til");

      // Refetch data immediately to ensure consistency with database
      await Promise.all([
        allStudentsQuery.refetch(),
        adminStudentsQuery.refetch(),
      ]);

      // After refetching, find the newly added admin in the updated data
      const newAdminStudent = students.find(
        (student) => student.id === selectedStudent
      );

      if (newAdminStudent) {
        // Create a new admin student object with the internal role if selected
        const adminStudentWithRole = {
          ...newAdminStudent,
          internal_role: (selectedPosition as InternalRole) || null,
        };

        // Update the adminStudents state immediately for UI
        setAdminStudents((prevAdmins) => [...prevAdmins, adminStudentWithRole]);

        // Update the internal roles state
        if (selectedPosition) {
          setStudentInternalRoles((prev) => ({
            ...prev,
            [selectedStudent]: selectedPosition as InternalRole,
          }));
        }

        // Switch to admin tab to show the newly added admin
        setActiveTab("admins");
      }

      setSelectedStudent(null);
      setSelectedPosition(null);
      setIsAddDialogOpen(false);
    } catch (error: any) {
      console.error("Error adding admin:", error);
      toast.error(
        `Kunne ikke legge til admin-rettigheter: ${error?.message || "Ukjent feil"}`
      );
    }
  };

  const handleRemoveAdmin = async () => {
    if (!studentToRemove) return;

    try {
      // Remove admin role from user
      const { error } = await supabase
        .from("user_roles")
        .delete()
        .eq("id", studentToRemove.id)
        .eq("role", "admin");

      if (error) {
        console.error("Error removing admin role:", error);
        toast.error(`Kunne ikke fjerne admin-rettigheter: ${error.message}`);
        return;
      }

      // Remove internal role
      const { error: roleError } = await supabase
        .from("internal_roles")
        .delete()
        .eq("student_id", studentToRemove.id);

      if (roleError) {
        console.error("Error removing internal role:", roleError);
        toast.error(`Kunne ikke fjerne intern rolle: ${roleError.message}`);
        return;
      }

      // Immediately update the UI by removing the admin from the state
      setAdminStudents((prevAdmins) =>
        prevAdmins.filter((admin) => admin.id !== studentToRemove.id)
      );

      // Also remove from internal roles state
      setStudentInternalRoles((prev) => {
        const newRoles = { ...prev };
        delete newRoles[studentToRemove.id];
        return newRoles;
      });

      toast.success("Admin-rettigheter fjernet");
      // Refetch data to ensure consistency with database
      allStudentsQuery.refetch();
      adminStudentsQuery.refetch();
      setStudentToRemove(null);
      setIsRemoveDialogOpen(false);
    } catch (error: any) {
      console.error("Error removing admin:", error);
      toast.error(
        `Kunne ikke fjerne admin-rettigheter: ${error?.message || "Ukjent feil"}`
      );
    }
  };

  const handleUpdatePosition = async (studentId: string, position: string) => {
    try {
      // First ensure the user has admin role
      const { data: existingRole } = await supabase
        .from("user_roles")
        .select("role")
        .eq("id", studentId)
        .eq("role", "admin")
        .single();

      // If user doesn't have admin role, add it
      if (!existingRole) {
        console.log("Adding missing admin role for user:", studentId);
        const { error: roleError } = await supabase
          .from("user_roles")
          .upsert({ id: studentId, role: "admin" });

        if (roleError) {
          console.error("Error adding admin role:", roleError);
          toast.error(
            `Kunne ikke legge til admin-rettigheter: ${roleError.message}`
          );
        }
      }

      // Update internal role
      const { error } = await supabase.from("internal_roles").upsert({
        student_id: studentId,
        role: position as InternalRole,
      });

      if (error) {
        console.error("Error updating position:", error);
        toast.error(`Kunne ikke oppdatere posisjon: ${error.message}`);
        return;
      }

      // Update local state
      setStudentInternalRoles((prev) => ({
        ...prev,
        [studentId]: position as InternalRole,
      }));

      // Also update the adminStudents state to reflect changes immediately
      setAdminStudents((prevAdmins) =>
        prevAdmins.map((admin) =>
          admin.id === studentId
            ? { ...admin, internal_role: position as InternalRole }
            : admin
        )
      );

      toast.success("Posisjon oppdatert");
      // Refetch data to ensure consistency
      adminStudentsQuery.refetch();
    } catch (error: any) {
      console.error("Error updating position:", error);
      toast.error(
        `Kunne ikke oppdatere posisjon: ${error?.message || "Ukjent feil"}`
      );
    }
  };

  // Reset filters
  const resetFilters = () => {
    setSearchTerm("");
    setSelectedYear("all");
    setSelectedStudyProgram("all");
  };

  // Get displayed students based on active tab and filters
  const getDisplayedStudents = () => {
    const displayedStudents =
      activeTab === "studenter" ? students : adminStudents;

    return displayedStudents.filter((student) => {
      // Filter by search term
      const matchesSearch = searchTerm
        ? student.firstname?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          student.surname?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          student.email?.toLowerCase().includes(searchTerm.toLowerCase())
        : true;

      // Filter by year
      const matchesYear =
        selectedYear === "all"
          ? true
          : student.year?.toString() === selectedYear;

      // Filter by study program
      const matchesStudyProgram =
        selectedStudyProgram === "all"
          ? true
          : student.study_program?.toString() === selectedStudyProgram;

      return matchesSearch && matchesYear && matchesStudyProgram;
    });
  };

  // Fetch study programs using the useGroups hook
  const { getStudyPrograms } = useGroups();
  const { data: studyProgramsData, isLoading: programsLoading } =
    getStudyPrograms();

  // Debug info for troubleshooting
  console.log("Admin students:", adminStudents);
  console.log("Total admin students:", adminStudents?.length || 0);
  console.log("Displayed students:", getDisplayedStudents().length);

  useEffect(() => {
    if (studyProgramsData) {
      setStudyPrograms(studyProgramsData);
    }
  }, [studyProgramsData]);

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
        <div className="flex gap-2">
          {activeTab === "admins" && (
            <Button
              onClick={syncInternalRolesWithAdminRoles}
              variant="outline"
              className="text-xs"
            >
              Synkroniser roller
            </Button>
          )}
          {activeTab === "studenter" && (
            <Button
              onClick={() => setIsAddDialogOpen(true)}
              className="bg-tpBlue hover:bg-tpBlue/90"
            >
              <UserCog className="mr-2 h-4 w-4" /> Legg til administrator
            </Button>
          )}
        </div>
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
