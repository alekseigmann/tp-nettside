"use client";

import { useState, useEffect, useMemo } from "react";
import { trpc } from "@/server/api/trpc/client";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { createClient } from "@/utils/supabase/client";
import {
  Shield,
  UserCog,
  Search,
  Plus,
  User,
  Users,
  Trash2,
  MoreVertical,
  X,
} from "lucide-react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import useGroups from "@/hooks/useGroups";
import { DataTable } from "@/components/ui/data-table";
import { ColumnDef } from "@tanstack/react-table";
import { TableSortHeader } from "@/components/ui/table-sort-header";
import FilterToolbar from "@/components/user/FilterToolbar";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

// Define the possible internal roles
const INTERNAL_ROLES = [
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
  "Mentor",
] as const;

type InternalRole = (typeof INTERNAL_ROLES)[number];

export default function AdminUsersPage() {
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
  const [studentSearchInput, setStudentSearchInput] = useState("");
  const [filteredStudentsForAdmin, setFilteredStudentsForAdmin] = useState<
    any[]
  >([]);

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

  // Fetch study programs using the useGroups hook
  const { getStudyPrograms } = useGroups();
  const { data: studyProgramsData, isLoading: programsLoading } =
    getStudyPrograms();

  useEffect(() => {
    if (studyProgramsData) {
      setStudyPrograms(studyProgramsData);
    }
  }, [studyProgramsData]);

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

  // Add this function to fetch students for the admin dialog
  const fetchStudentsForAdmin = async (query: string) => {
    if (!query) {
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
          (student.firstname?.toLowerCase().includes(query.toLowerCase()) ||
            student.surname?.toLowerCase().includes(query.toLowerCase()) ||
            student.email?.toLowerCase().includes(query.toLowerCase()))
      )
      .slice(0, 5); // Limit to 5 results

    setFilteredStudentsForAdmin(filtered);
  };

  // Add this useEffect to handle search input changes
  useEffect(() => {
    const timeout = setTimeout(() => {
      fetchStudentsForAdmin(studentSearchInput);
    }, 300); // 300ms debounce

    return () => clearTimeout(timeout);
  }, [studentSearchInput, students, adminStudents]);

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
      // Refetch data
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

      toast.success("Admin-rettigheter fjernet");
      // Refetch data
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

  if (!isAuthorized) {
    return (
      <div className="container mx-auto py-10 mt-20">
        <div className="flex items-center justify-center h-[50vh]">
          <p className="text-muted-foreground">Sjekker tilgang...</p>
        </div>
      </div>
    );
  }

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
            {loading ? (
              <div className="flex items-center justify-center h-[200px]">
                <p className="text-muted-foreground">Laster studenter...</p>
              </div>
            ) : (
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
            )}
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
            {loading ? (
              <div className="flex items-center justify-center h-[200px]">
                <p className="text-muted-foreground">
                  Laster administratorer...
                </p>
              </div>
            ) : (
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
            )}
          </div>
        </TabsContent>
      </Tabs>

      {/* Add Admin Dialog */}
      <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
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
                          setStudentSearchInput(
                            `${fullName}, ${student.email}`
                          );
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
            <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>
              Avbryt
            </Button>
            <Button onClick={handleAddAdmin}>Legg til</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Remove Admin Confirmation */}
      <AlertDialog
        open={isRemoveDialogOpen}
        onOpenChange={setIsRemoveDialogOpen}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Fjern administrator</AlertDialogTitle>
            <AlertDialogDescription>
              Er du sikker på at du vil fjerne administrator-rettigheter fra{" "}
              {studentToRemove
                ? `${studentToRemove.firstname} ${studentToRemove.surname}`
                : "denne brukeren"}
              ? Dette vil også fjerne alle interne roller.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Avbryt</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleRemoveAdmin}
              className="bg-red-600 hover:bg-red-700"
            >
              Fjern
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

// Students DataTable Component
interface StudentDataTableProps {
  students: any[];
  searchTerm: string;
  setSearchTerm: (value: string) => void;
  filterConfig: any[];
  resetFilters: () => void;
  studyPrograms: any[];
  onRowClick: (student: any) => void;
}

function StudentsDataTable({
  students,
  searchTerm,
  setSearchTerm,
  filterConfig,
  resetFilters,
  studyPrograms,
  onRowClick,
}: StudentDataTableProps) {
  // Define columns for the data table
  const columns = useMemo<ColumnDef<any>[]>(
    () => [
      {
        accessorKey: "firstname",
        header: ({ column }) => (
          <TableSortHeader column={column} title="Navn" />
        ),
        cell: ({ row }) => {
          const firstname = row.getValue("firstname") as string;
          const surname = row.getValue("surname") as string;
          const profileImageUrl = row.original.profile_image_url;

          // Get initials for avatar fallback
          const getInitials = () => {
            return firstname ? firstname.charAt(0).toUpperCase() : "";
          };

          return (
            <div className="flex items-center space-x-3">
              <Avatar className="h-8 w-8">
                <AvatarImage
                  src={profileImageUrl || undefined}
                  alt={`${firstname} ${surname}`}
                />
                <AvatarFallback className="bg-primary text-primary-foreground">
                  {getInitials()}
                </AvatarFallback>
              </Avatar>
              <div className="font-medium">
                {firstname} {surname}
              </div>
            </div>
          );
        },
      },
      {
        accessorKey: "surname",
        header: () => null,
        cell: () => null,
      },
      {
        accessorKey: "email",
        header: ({ column }) => (
          <TableSortHeader column={column} title="E-post" />
        ),
      },
      {
        accessorKey: "study_program",
        header: ({ column }) => (
          <TableSortHeader column={column} title="Studieprogram" />
        ),
        cell: ({ row }) => {
          const studyProgramId = row.getValue("study_program") as number;
          const studyProgramName =
            studyPrograms.find((program) => program.id === studyProgramId)
              ?.name || "Ukjent";
          return <div>{studyProgramName}</div>;
        },
      },
      {
        accessorKey: "specialization",
        header: ({ column }) => (
          <TableSortHeader column={column} title="Spesialisering" />
        ),
        cell: ({ row }) => {
          const specialization = row.getValue("specialization") as string;
          return <div>{specialization || "Ingen"}</div>;
        },
      },
      {
        accessorKey: "year",
        header: ({ column }) => (
          <TableSortHeader column={column} title="Årstrinn" />
        ),
        cell: ({ row }) => {
          const year = row.getValue("year") as number;
          return <div>{year || "Ukjent"}</div>;
        },
      },
    ],
    [studyPrograms]
  );

  return (
    <div>
      <FilterToolbar
        searchQuery={searchTerm}
        setSearchQuery={setSearchTerm}
        filters={filterConfig}
        resetFilters={resetFilters}
        searchPlaceholder="Søk etter studenter..."
      />
      <div className="bg-white rounded-lg">
        <DataTable columns={columns} data={students} onRowClick={onRowClick} />
      </div>
    </div>
  );
}

// Admins DataTable Component
interface AdminsDataTableProps {
  students: any[];
  internalRoles: Record<string, InternalRole | null>;
  onUpdatePosition: (studentId: string, position: string) => void;
  onRemoveAdmin: (student: any) => void;
  setRemoveDialogOpen: (open: boolean) => void;
  searchTerm: string;
  setSearchTerm: (value: string) => void;
  filterConfig: any[];
  resetFilters: () => void;
  studyPrograms: any[];
  onRowClick: (student: any) => void;
}

function AdminsDataTable({
  students,
  internalRoles,
  onUpdatePosition,
  onRemoveAdmin,
  setRemoveDialogOpen,
  searchTerm,
  setSearchTerm,
  filterConfig,
  resetFilters,
  studyPrograms,
  onRowClick,
}: AdminsDataTableProps) {
  const handlePositionChange = (studentId: string, position: string) => {
    onUpdatePosition(studentId, position);
  };

  // Define columns for the data table
  const columns = useMemo<ColumnDef<any>[]>(
    () => [
      {
        accessorKey: "firstname",
        header: ({ column }) => (
          <TableSortHeader column={column} title="Navn" />
        ),
        cell: ({ row }) => {
          const firstname = row.getValue("firstname") as string;
          const surname = row.getValue("surname") as string;
          const profileImageUrl = row.original.profile_image_url;

          // Get initials for avatar fallback
          const getInitials = () => {
            return firstname ? firstname.charAt(0).toUpperCase() : "";
          };

          return (
            <div className="flex items-center space-x-3">
              <Avatar className="h-8 w-8">
                <AvatarImage
                  src={profileImageUrl || undefined}
                  alt={`${firstname} ${surname}`}
                />
                <AvatarFallback className="bg-primary text-primary-foreground">
                  {getInitials()}
                </AvatarFallback>
              </Avatar>
              <div className="font-medium">
                {firstname} {surname}
              </div>
            </div>
          );
        },
      },
      {
        accessorKey: "surname",
        header: () => null,
        cell: () => null,
      },
      {
        accessorKey: "email",
        header: ({ column }) => (
          <TableSortHeader column={column} title="E-post" />
        ),
      },
      {
        accessorKey: "study_program",
        header: ({ column }) => (
          <TableSortHeader column={column} title="Studieprogram" />
        ),
        cell: ({ row }) => {
          const studyProgramId = row.getValue("study_program") as number;
          const studyProgramName =
            studyPrograms.find((program) => program.id === studyProgramId)
              ?.name || "Ukjent";
          return <div>{studyProgramName}</div>;
        },
      },
      {
        accessorKey: "specialization",
        header: ({ column }) => (
          <TableSortHeader column={column} title="Spesialisering" />
        ),
        cell: ({ row }) => {
          const specialization = row.getValue("specialization") as string;
          return <div>{specialization || "Ingen"}</div>;
        },
      },
      {
        accessorKey: "year",
        header: ({ column }) => (
          <TableSortHeader column={column} title="Årstrinn" />
        ),
        cell: ({ row }) => {
          const year = row.getValue("year") as number;
          return <div>{year || "Ukjent"}</div>;
        },
      },
      {
        accessorKey: "position",
        header: ({ column }) => (
          <TableSortHeader column={column} title="Posisjon" />
        ),
        cell: ({ row }) => {
          const studentId = row.original.id;
          const currentPosition = internalRoles[studentId] || "";

          return (
            <Select
              value={currentPosition}
              onValueChange={(value) => handlePositionChange(studentId, value)}
            >
              <SelectTrigger
                className="w-[180px]"
                onClick={(e) => e.stopPropagation()}
              >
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
          );
        },
      },
      {
        id: "actions",
        cell: ({ row }) => {
          const student = row.original;
          return (
            <div
              className="flex justify-end"
              onClick={(e) => e.stopPropagation()}
            >
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="h-8 w-8 p-0">
                    <span className="sr-only">Åpne meny</span>
                    <MoreVertical className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem
                    className="text-red-600 cursor-pointer"
                    onClick={() => {
                      onRemoveAdmin(student);
                      setRemoveDialogOpen(true);
                    }}
                  >
                    <Trash2 className="mr-2 h-4 w-4" />
                    Fjern admin
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          );
        },
      },
    ],
    [
      internalRoles,
      onUpdatePosition,
      onRemoveAdmin,
      setRemoveDialogOpen,
      studyPrograms,
    ]
  );

  return (
    <div>
      <FilterToolbar
        searchQuery={searchTerm}
        setSearchQuery={setSearchTerm}
        filters={filterConfig}
        resetFilters={resetFilters}
        searchPlaceholder="Søk etter administratorer..."
      />
      <div className="bg-white rounded-lg">
        <DataTable columns={columns} data={students} onRowClick={onRowClick} />
      </div>
    </div>
  );
}
