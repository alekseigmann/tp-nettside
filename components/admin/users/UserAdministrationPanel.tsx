"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Shield, UserCog, Users } from "lucide-react";
import { StudentsDataTable } from "@/components/admin/users/StudentsDataTable";
import {
  AdminsDataTable,
  InternalRole,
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
  const syncRolesMutation =
    trpc.admin.syncInternalRolesWithAdminRoles.useMutation({
      onSuccess: () => {
        toast.success("Roller synkronisert");
        refetchAdminStudents();
      },
      onError: (error) => {
        toast.error(`Kunne ikke synkronisere roller: ${error.message}`);
      },
    });

  const updateRoleMutation = trpc.admin.updateInternalRole.useMutation({
    onSuccess: () => {
      toast.success("Posisjon oppdatert");
      refetchAdminStudents();
    },
    onError: (error) => {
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
    onSuccess: () => {
      // After promoting to admin, set internal role if selected
      if (selectedPosition && selectedStudent) {
        updateRoleMutation.mutate({
          studentId: selectedStudent,
          role: selectedPosition as InternalRole,
        });
      } else {
        toast.success("Admin-rettigheter lagt til");
        refetchAdminStudents();
      }
    },
    onError: (error) => {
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

    // First promote to admin
    await promoteToAdminMutation.mutateAsync({ userId: selectedStudent });

    // The rest is handled in the onSuccess callback of promoteToAdminMutation

    // After successful operation, clean up UI
    setSelectedStudent(null);
    setSelectedPosition(null);
    setIsAddDialogOpen(false);
    setActiveTab("admins");
  }, [selectedStudent, selectedPosition, promoteToAdminMutation]);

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

  // Handle syncing roles
  const handleSyncRoles = useCallback(async () => {
    await syncRolesMutation.mutateAsync();
  }, [syncRolesMutation]);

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
            `/admin/users${value === "admins" ? "?tab=admins" : ""}`,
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
          <StudentsDataTable
            data={getDisplayedStudents()}
            filterConfig={enhancedFilterConfig}
            searchTerm={searchTerm}
            setSearchTerm={setSearchTerm}
            studyPrograms={studyPrograms || []}
            onAddAdmin={(studentId) => {
              setSelectedStudent(studentId);
              setIsAddDialogOpen(true);
            }}
          />
        </TabsContent>

        <TabsContent
          value="admins"
          className="mt-0 border-none p-0 outline-none"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold">Administratorer</h3>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handleSyncRoles}
                disabled={syncRolesMutation.isPending}
              >
                <UserCog className="h-4 w-4 mr-2" />
                Synkroniser roller
              </Button>
            </div>
          </div>

          <AdminsDataTable
            data={getDisplayedStudents()}
            internalRoles={internalRoles}
            onUpdatePosition={handleUpdatePosition}
            onRemoveAdmin={(admin) => {
              setStudentToRemove(admin);
              setIsRemoveDialogOpen(true);
            }}
            searchTerm={searchTerm}
            setSearchTerm={setSearchTerm}
          />
        </TabsContent>
      </Tabs>

      {/* Add admin dialog */}
      <AddAdminDialog
        open={isAddDialogOpen}
        onOpenChange={setIsAddDialogOpen}
        students={nonAdminStudents}
        selectedStudent={selectedStudent}
        setSelectedStudent={setSelectedStudent}
        positions={INTERNAL_ROLES}
        selectedPosition={selectedPosition}
        setSelectedPosition={setSelectedPosition}
        onAddAdmin={handleAddAdmin}
        isLoading={promoteToAdminMutation.isPending}
      />

      {/* Remove admin dialog */}
      <RemoveAdminDialog
        open={isRemoveDialogOpen}
        onOpenChange={setIsRemoveDialogOpen}
        student={studentToRemove}
        onRemoveAdmin={handleRemoveAdmin}
        isLoading={removeAdminMutation.isPending}
      />
    </>
  );
}
