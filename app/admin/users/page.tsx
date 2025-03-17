"use client";

import { useState, useEffect } from "react";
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
      // Remove admin role
      const { error } = await supabase
        .from("user_roles")
        .delete()
        .eq("id", studentToRemove.id)
        .eq("role", "admin");

      if (error) {
        throw error;
      }

      // Remove internal role
      const { error: roleError } = await supabase
        .from("internal_roles")
        .delete()
        .eq("student_id", studentToRemove.id);

      if (roleError) {
        console.error("Error removing internal role:", roleError);
        // Don't throw error here, as the admin role is already removed
      }

      // Update local state
      setStudentInternalRoles((prev) => {
        const newRoles = { ...prev };
        delete newRoles[studentToRemove.id];
        return newRoles;
      });

      toast.success("Admin-rettigheter fjernet");
      // Refetch data
      allStudentsQuery.refetch();
      adminStudentsQuery.refetch();
      setIsRemoveDialogOpen(false);
      setStudentToRemove(null);
    } catch (error) {
      console.error("Error removing admin:", error);
      toast.error("Kunne ikke fjerne admin-rettigheter");
    }
  };

  const handleUpdatePosition = async (studentId: string, position: string) => {
    try {
      // Validate inputs
      if (!studentId || !position) {
        toast.error("Ugyldig student ID eller posisjon");
        return;
      }

      // Show loading toast
      toast.loading("Oppdaterer intern rolle...");

      console.log("Updating internal role:", {
        student_id: studentId,
        role: position,
      });

      const { error, data } = await supabase
        .from("internal_roles")
        .upsert({
          student_id: studentId,
          role: position as InternalRole,
        })
        .select();

      console.log("Internal role update response:", { data, error });

      if (error) {
        console.error("Error updating internal role:", error);
        toast.dismiss();
        toast.error(`Kunne ikke oppdatere intern rolle: ${error.message}`);
        return;
      }

      // Update local state
      setStudentInternalRoles((prev) => ({
        ...prev,
        [studentId]: position as InternalRole,
      }));

      toast.dismiss();
      toast.success("Intern rolle oppdatert");
    } catch (error: any) {
      console.error("Error updating internal role:", error);
      toast.dismiss();
      toast.error(
        `Kunne ikke oppdatere intern rolle: ${error?.message || "Ukjent feil"}`
      );
    }
  };

  // Filter students based on search term
  const filteredStudents = students.filter((student) => {
    const fullName = `${student.firstname || ""} ${student.surname || ""}`
      .trim()
      .toLowerCase();
    const email = (student.email || "").toLowerCase();
    const term = searchTerm.toLowerCase();

    return fullName.includes(term) || email.includes(term);
  });

  // Filter out students who are already admins
  const nonAdminStudents = filteredStudents.filter(
    (student) => !adminStudents.some((admin) => admin.id === student.id)
  );

  // Get leadership students (with "sjef" in position)
  const leadershipStudents = adminStudents.filter((admin) => {
    const position = studentInternalRoles[admin.id];
    return position && position.toLowerCase().includes("sjef");
  });

  // Get displayed students based on active tab
  const getDisplayedStudents = () => {
    switch (activeTab) {
      case "teknologiporten":
        return adminStudents;
      case "ledergruppen":
        return leadershipStudents;
      case "studenter":
      default:
        return nonAdminStudents;
    }
  };

  // Calculate stats
  const totalStudents = students.length;
  const totalAdmins = adminStudents.length;
  const totalLeadership = leadershipStudents.length;

  if (!isAuthorized) {
    return (
      <div className="container mx-auto py-10 mt-20">
        <div className="flex items-center justify-center h-[50vh]">
          <p className="text-muted-foreground">Laster...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen max-w-screen">
      {/* Header section with stats */}
      <div className="bg-white py-8 px-4 md:px-8 shadow-sm">
        <div className="container mx-auto">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6">
            <h1 className="text-3xl font-bold">Administrer brukere</h1>

            <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
              <DialogTrigger asChild>
                <Button className="bg-tpBlue hover:bg-tpBlue/90 mt-4 md:mt-0">
                  <Plus className="mr-2 h-4 w-4" /> Legg til admin
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Legg til admin</DialogTitle>
                  <DialogDescription>
                    Gi en student admin-rettigheter og tildel en rolle
                  </DialogDescription>
                </DialogHeader>

                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label htmlFor="student">Velg student</Label>
                    <Select
                      value={selectedStudent || ""}
                      onValueChange={setSelectedStudent}
                    >
                      <SelectTrigger id="student">
                        <SelectValue placeholder="Velg student" />
                      </SelectTrigger>
                      <SelectContent>
                        {nonAdminStudents.map((student) => (
                          <SelectItem key={student.id} value={student.id}>
                            {`${student.firstname || ""} ${student.surname || ""}`.trim()}{" "}
                            ({student.email})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="position">Velg posisjon</Label>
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
                    onClick={() => setIsAddDialogOpen(false)}
                  >
                    Avbryt
                  </Button>
                  <Button onClick={handleAddAdmin} disabled={!selectedStudent}>
                    Legg til
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-tpBlue/5 rounded-lg p-4">
              <p className="text-sm text-gray-500">Totalt antall studenter</p>
              <p className="text-3xl font-bold">{totalStudents}</p>
            </div>
            <div className="bg-tpBlue/5 rounded-lg p-4">
              <p className="text-sm text-gray-500">Teknologiporten-medlemmer</p>
              <p className="text-3xl font-bold">{totalAdmins}</p>
            </div>
            <div className="bg-tpBlue/5 rounded-lg p-4">
              <p className="text-sm text-gray-500">Ledergruppen</p>
              <p className="text-3xl font-bold">{totalLeadership}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Table section */}
      <div className="container mx-auto py-8 px-4">
        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
            <div className="inline-flex rounded-md border border-gray-200 p-1 bg-white">
              <button
                className={`px-4 py-2 text-sm font-medium rounded-md ${
                  activeTab === "studenter"
                    ? "bg-[#111827] text-white"
                    : "bg-white text-gray-700 hover:bg-gray-100"
                }`}
                onClick={() => setActiveTab("studenter")}
              >
                Studenter
              </button>
              <button
                className={`px-4 py-2 text-sm font-medium rounded-md ${
                  activeTab === "teknologiporten"
                    ? "bg-[#111827] text-white"
                    : "bg-white text-gray-700 hover:bg-gray-100"
                }`}
                onClick={() => setActiveTab("teknologiporten")}
              >
                Teknologiporten
              </button>
              <button
                className={`px-4 py-2 text-sm font-medium rounded-md ${
                  activeTab === "ledergruppen"
                    ? "bg-[#111827] text-white"
                    : "bg-white text-gray-700 hover:bg-gray-100"
                }`}
                onClick={() => setActiveTab("ledergruppen")}
              >
                Ledergruppen
              </button>
            </div>

            <div className="relative w-full md:w-64">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Søk etter brukere..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-8"
              />
            </div>
          </div>

          {loading ? (
            <div className="text-center py-8">
              <p className="text-muted-foreground">Laster brukere...</p>
            </div>
          ) : (
            <UsersTable
              students={getDisplayedStudents()}
              internalRoles={studentInternalRoles}
              onUpdatePosition={handleUpdatePosition}
              onRemoveAdmin={(student) => {
                setStudentToRemove(student);
                setIsRemoveDialogOpen(true);
              }}
              isAdmin={activeTab !== "studenter"}
            />
          )}
        </div>
      </div>

      {/* Remove admin confirmation dialog */}
      <AlertDialog
        open={isRemoveDialogOpen}
        onOpenChange={setIsRemoveDialogOpen}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Fjern admin-rettigheter</AlertDialogTitle>
            <AlertDialogDescription>
              Er du sikker på at du vil fjerne admin-rettigheter fra{" "}
              {studentToRemove
                ? `${studentToRemove.firstname} ${studentToRemove.surname}`
                : "denne brukeren"}
              ? Dette vil også fjerne brukerens posisjon.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Avbryt</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleRemoveAdmin}
              className="bg-red-600 hover:bg-red-700"
            >
              Fjern rettigheter
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

// Users table component
function UsersTable({
  students,
  internalRoles,
  onUpdatePosition,
  onRemoveAdmin,
  isAdmin,
}: {
  students: any[];
  internalRoles: Record<string, InternalRole | null>;
  onUpdatePosition: (studentId: string, position: string) => void;
  onRemoveAdmin: (student: any) => void;
  isAdmin: boolean;
}) {
  if (students.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        Ingen brukere funnet
      </div>
    );
  }

  // Function to safely handle position changes
  const handlePositionChange = (studentId: string, position: string) => {
    if (!studentId || !position) {
      toast.error("Ugyldig student ID eller posisjon");
      return;
    }
    onUpdatePosition(studentId, position);
  };

  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Navn</TableHead>
            <TableHead>E-post</TableHead>
            <TableHead>Årstrinn</TableHead>
            {isAdmin && <TableHead>Intern rolle</TableHead>}
            <TableHead className="w-[50px]"></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {students.map((student) => {
            const hasInternalRole = internalRoles[student.id] !== undefined;

            return (
              <TableRow key={student.id}>
                <TableCell className="font-medium">
                  {`${student.firstname || ""} ${student.surname || ""}`.trim()}
                </TableCell>
                <TableCell>{student.email}</TableCell>
                <TableCell>{student.year}</TableCell>
                {isAdmin && (
                  <TableCell>
                    {hasInternalRole ? (
                      <Select
                        value={internalRoles[student.id] || ""}
                        onValueChange={(value) =>
                          handlePositionChange(student.id, value)
                        }
                      >
                        <SelectTrigger className="w-[180px]">
                          <SelectValue placeholder="Velg intern rolle" />
                        </SelectTrigger>
                        <SelectContent>
                          {INTERNAL_ROLES.map((role) => (
                            <SelectItem key={role} value={role}>
                              {role}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    ) : (
                      <span className="text-muted-foreground">-</span>
                    )}
                  </TableCell>
                )}
                <TableCell>
                  {isAdmin && hasInternalRole && (
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 p-0"
                        >
                          <MoreVertical className="h-4 w-4" />
                          <span className="sr-only">Åpne meny</span>
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Handlinger</DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                          className="text-red-600 focus:text-red-600"
                          onClick={() => onRemoveAdmin(student)}
                        >
                          <Trash2 className="h-4 w-4 mr-2" />
                          Fjern admin
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  )}
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
