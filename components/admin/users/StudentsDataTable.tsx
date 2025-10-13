import { useMemo } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { DataTable } from "@/components/ui/data-table";
import { TableSortHeader } from "@/components/ui/table-sort-header";
import FilterToolbar from "@/components/user/FilterToolbar";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

interface StudentDataTableProps {
  students: any[];
  searchTerm: string;
  setSearchTerm: (value: string) => void;
  filterConfig: any[];
  resetFilters: () => void;
  studyPrograms: any[];
  onRowClick: (student: any) => void;
}

export function StudentsDataTable({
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
