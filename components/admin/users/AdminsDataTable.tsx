import { useMemo } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { DataTable } from "@/components/ui/data-table";
import { TableSortHeader } from "@/components/ui/table-sort-header";
import FilterToolbar from "@/components/user/FilterToolbar";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { MoreVertical, Trash2 } from "lucide-react";

// Define the possible internal roles
export const INTERNAL_ROLES = [
  "Leder",
  "Nestleder",
  "IT sjef",
  "IT",
  "Bedriftsjef",
  "Bedrift",
  "Salgsjef",
  "Salg",
  "Planleggingssjef",
  "Planlegging",
  "MF sjef",
  "MF",
  "Økonomisjef",
  "Økonomi",
  "Prosjektsjef",
  "Prosjekt",
  "HR",
  "Mentor",
] as const;

export type InternalRole = (typeof INTERNAL_ROLES)[number];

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

export function AdminsDataTable({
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
