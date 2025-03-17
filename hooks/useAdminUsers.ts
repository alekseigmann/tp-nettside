import { useState, useEffect } from "react";
import { trpc } from "@/server/api/trpc/client";
import { toast } from "sonner";
import { createClient } from "@/utils/supabase/client";
import { useRouter } from "next/navigation";
import { InternalRole } from "@/components/admin/users/AdminsDataTable";

export default function useAdminUsers() {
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

  const router = useRouter();
  const supabase = createClient();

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

      // Find the student in the students array to add to admin list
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

      toast.success("Admin-rettigheter lagt til");
      // Refetch data to ensure consistency with database
      allStudentsQuery.refetch();
      adminStudentsQuery.refetch();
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

  return {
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
  };
}
