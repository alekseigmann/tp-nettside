"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Shield, Users } from "lucide-react";
import { StudentsDataTable } from "@/components/admin/users/StudentsDataTable";
import {
  AdminsDataTable,
  type InternalRole,
  INTERNAL_ROLES,
} from "@/components/admin/users/AdminsDataTable";
import { AddAdminDialog } from "@/components/admin/users/AddAdminDialog";
import { RemoveAdminDialog } from "@/components/admin/users/RemoveAdminDialog";
import { trpc } from "@/server/api/trpc/client";
import { toast } from "sonner";

interface UserAdministrationPanelProps {
  allStudents: any[];
  adminStudents: any[];
  internalRoles: Record<string, InternalRole | null>;
  studyPrograms: any[] | null;
  filterConfig: any[];
  initialTab: string;
}

export function UserAdministrationPanel({
  allStudents,
  adminStudents: initialAdminStudents,
  internalRoles: initialInternalRoles,
  studyPrograms,
  filterConfig,
  initialTab,
}: UserAdministrationPanelProps) {
  const router = useRouter();

  // State for filtering and UI
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedYear, setSelectedYear] = useState<string>("all");
  const [selectedStudyProgram, setSelectedStudyProgram] =
    useState<string>("all");
  const [activeTab, setActiveTab] = useState(initialTab);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState<string | null>(null);
  const [selectedPosition, setSelectedPosition] = useState<string | null>(null);
  const [studentToRemove, setStudentToRemove] = useState<any | null>(null);
  const [isRemoveDialogOpen, setIsRemoveDialogOpen] = useState(false);

  // State for data that can change
  const [adminStudents, setAdminStudents] = useState(initialAdminStudents);
  const [internalRoles, setInternalRoles] = useState(initialInternalRoles);

  // tRPC mutations
  const updateRoleMutation = trpc.admin.updateInternalRole.useMutation({
    onSuccess: () => {
      toast.success("Posisjon oppdatert");
      refetchAdminStudents();
    },
    onError: (error) => {
      console.error("Error updating internal role:", error);
      toast.error(`Kunne ikke oppdatere posisjon: ${error.message}`);
    },
  });

  const removeAdminMutation =
    trpc.admin.removeAdminWithInternalRole.useMutation({
      onSuccess: () => {
        toast.success("Admin-rettigheter fjernet");
        refetchAdminStudents();
      },
      onError: (error) => {
        toast.error(`Kunne ikke fjerne admin-rettigheter: ${error.message}`);
      },
    });

  const promoteToAdminMutation = trpc.admin.promoteToAdmin.useMutation({
    onError: (error) => {
      console.error("Failed to promote to admin:", error);
      toast.error(`Kunne ikke legge til admin-rettigheter: ${error.message}`);
    },
  });

  // Refetch admin students data
  const adminStudentsQuery = trpc.students.getAdminStudents.useQuery(
    undefined,
    {
      initialData: initialAdminStudents,
      refetchOnWindowFocus: false,
    }
  );

  const refetchAdminStudents = useCallback(() => {
    adminStudentsQuery.refetch().then((result) => {
      if (result.data) {
        setAdminStudents(result.data);

        // Update internal roles
        const roles: Record<string, InternalRole | null> = {};
        result.data.forEach((admin) => {
          if (admin.internal_role) {
            roles[admin.id] = admin.internal_role as InternalRole;
          } else {
            roles[admin.id] = null;
          }
        });
        setInternalRoles(roles);
      }
    });
  }, [adminStudentsQuery]);

  // Handlers for admin actions
  const handleAddAdmin = useCallback(async () => {
    if (!selectedStudent) {
      toast.error("Velg en student først");
      return;
    }

    try {
      // Show loading toast
      const loadingToastId = toast.loading("Legger til administrator...");

      // First promote to admin
      await promoteToAdminMutation.mutateAsync({ userId: selectedStudent });

      // If a position is selected, set it after promoting to admin
      if (selectedPosition) {
        try {
          // Wait a bit longer for the admin role to be set in the database
          await new Promise((resolve) => setTimeout(resolve, 1000));

          // Update the internal role
          await updateRoleMutation.mutateAsync({
            studentId: selectedStudent,
            role: selectedPosition as InternalRole,
          });

          // Success message with position
          toast.success(
            `Administrator lagt til med posisjon: ${selectedPosition}`,
            {
              id: loadingToastId,
            }
          );
        } catch (error) {
          console.error("Error setting position:", error);
          // Still mark the admin promotion as successful
          toast.success(
            "Administrator lagt til, men kunne ikke sette posisjon",
            {
              id: loadingToastId,
            }
          );

          // Log additional error details for debugging
          if (error instanceof Error) {
            console.error("Position error details:", {
              message: error.message,
              name: error.name,
              stack: error.stack,
            });
          }
        }
      } else {
        // Success message without position
        toast.success("Administrator lagt til", {
          id: loadingToastId,
        });
      }

      // Refetch admin students list
      refetchAdminStudents();

      // Clean up UI state
      setSelectedStudent(null);
      setSelectedPosition(null);
      setIsAddDialogOpen(false);
      setActiveTab("admins");
    } catch (error) {
      console.error("Error in handleAddAdmin:", error);
      toast.error(
        `Kunne ikke legge til administrator: ${error instanceof Error ? error.message : "Ukjent feil"}`
      );

      // Keep dialog open on error
      setIsAddDialogOpen(true);
    }
  }, [
    selectedStudent,
    selectedPosition,
    promoteToAdminMutation,
    updateRoleMutation,
    refetchAdminStudents,
  ]);

  const handleRemoveAdmin = useCallback(async () => {
    if (!studentToRemove) return;

    // Remove admin and internal role
    await removeAdminMutation.mutateAsync({ studentId: studentToRemove.id });

    // Optimistically update UI
    setAdminStudents((prevAdmins) =>
      prevAdmins.filter((admin) => admin.id !== studentToRemove.id)
    );

    // Clean up
    setStudentToRemove(null);
    setIsRemoveDialogOpen(false);
  }, [studentToRemove, removeAdminMutation]);

  const handleUpdatePosition = useCallback(
    (studentId: string, position: string) => {
      // Update internal role
      updateRoleMutation.mutate({
        studentId,
        role: position as InternalRole,
      });

      // Optimistically update UI
      setInternalRoles((prev) => ({
        ...prev,
        [studentId]: position as InternalRole,
      }));

      setAdminStudents((prevAdmins) =>
        prevAdmins.map((admin) =>
          admin.id === studentId
            ? { ...admin, internal_role: position as InternalRole }
            : admin
        )
      );
    },
    [updateRoleMutation]
  );

  // Reset filters
  const resetFilters = useCallback(() => {
    setSearchTerm("");
    setSelectedYear("all");
    setSelectedStudyProgram("all");
  }, []);

  // Get displayed students based on active tab and filters
  const getDisplayedStudents = useCallback(() => {
    const displayedStudents =
      activeTab === "studenter" ? allStudents : adminStudents;

    // Check if displayedStudents is undefined or not an array
    if (!Array.isArray(displayedStudents)) {
      console.error(
        "[DEBUG] displayedStudents is not an array:",
        displayedStudents
      );
      return [];
    }

    const filteredStudents = displayedStudents.filter((student) => {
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

    return filteredStudents;
  }, [
    activeTab,
    allStudents,
    adminStudents,
    searchTerm,
    selectedYear,
    selectedStudyProgram,
  ]);

  // Update filter config to include setValue functions
  const enhancedFilterConfig = filterConfig.map((config) => {
    if (config.id === "year") {
      return {
        ...config,
        value: selectedYear,
        setValue: setSelectedYear,
      };
    } else if (config.id === "studyProgram") {
      return {
        ...config,
        value: selectedStudyProgram,
        setValue: setSelectedStudyProgram,
      };
    }
    return config;
  });

  // Find non-admin students for the add admin dialog
  const nonAdminStudents = allStudents.filter(
    (student) =>
      !adminStudents.some((admin) => admin.id === student.id) &&
      student.firstname && // Filter out incomplete student records
      student.surname
  );

  return (
    <>
      <Tabs
        defaultValue={activeTab}
        value={activeTab}
        onValueChange={(value) => {
          setActiveTab(value);
          resetFilters();
          // Update URL without refreshing
          router.push(
            `/admin/brukere${value === "admins" ? "?tab=admins" : ""}`,
            { scroll: false }
          );
        }}
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 gap-4">
          <TabsList>
            <TabsTrigger value="studenter" className="flex items-center gap-2">
              <Users className="h-4 w-4" />
              <span>Studenter</span>
            </TabsTrigger>
            <TabsTrigger value="admins" className="flex items-center gap-2">
              <Shield className="h-4 w-4" />
              <span>Administratorer</span>
            </TabsTrigger>
          </TabsList>
        </div>

        <TabsContent
          value="studenter"
          className="mt-0 border-none p-0 outline-none"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold">Studenter</h3>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsAddDialogOpen(true)}
              >
                <Shield className="h-4 w-4 mr-2" />
                Legg til administrator
              </Button>
            </div>
          </div>

          <StudentsDataTable
            students={getDisplayedStudents()}
            filterConfig={enhancedFilterConfig}
            searchTerm={searchTerm}
            setSearchTerm={setSearchTerm}
            studyPrograms={studyPrograms || []}
            onRowClick={(student) => {
              router.push(`/admin/brukere/${student.id}`);
            }}
            resetFilters={resetFilters}
          />
        </TabsContent>

        <TabsContent
          value="admins"
          className="mt-0 border-none p-0 outline-none"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold">Administratorer</h3>
          </div>

          <AdminsDataTable
            students={getDisplayedStudents()}
            internalRoles={internalRoles}
            onUpdatePosition={handleUpdatePosition}
            onRemoveAdmin={(admin) => {
              setStudentToRemove(admin);
              setIsRemoveDialogOpen(true);
            }}
            setRemoveDialogOpen={setIsRemoveDialogOpen}
            searchTerm={searchTerm}
            setSearchTerm={setSearchTerm}
            filterConfig={enhancedFilterConfig}
            resetFilters={resetFilters}
            studyPrograms={studyPrograms || []}
            onRowClick={(student) => {
              router.push(`/admin/brukere/${student.id}`);
            }}
          />
        </TabsContent>
      </Tabs>

      {/* Add admin dialog */}
      <AddAdminDialog
        open={isAddDialogOpen}
        onOpenChange={setIsAddDialogOpen}
        students={nonAdminStudents}
        adminStudents={adminStudents}
        selectedStudent={selectedStudent}
        setSelectedStudent={setSelectedStudent}
        selectedPosition={selectedPosition}
        setSelectedPosition={setSelectedPosition}
        onAddAdmin={handleAddAdmin}
        isLoading={promoteToAdminMutation.isPending}
      />

      {/* Remove admin dialog */}
      <RemoveAdminDialog
        open={isRemoveDialogOpen}
        onOpenChange={setIsRemoveDialogOpen}
        studentToRemove={studentToRemove}
        onRemoveAdmin={handleRemoveAdmin}
        isLoading={removeAdminMutation.isPending}
      />
    </>
  );
}
