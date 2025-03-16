"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import type { Company, JobListing } from "@/app/global";
import { DataTable } from "@/components/ui/data-table";
import { Badge } from "@/components/ui/badge";
import { ColumnDef, Row, CellContext } from "@tanstack/react-table";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Search,
  ChevronDown,
  RotateCcw,
  ArrowUpDown,
  MapPin,
  Calendar,
  Plus,
  Trash2,
  MoreVertical,
} from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuCheckboxItem,
  DropdownMenuTrigger,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { toast } from "sonner";
import { trpc } from "@/server/api/trpc/client";
import FilterToolbar from "./FilterToolbar";
import { TableSortHeader } from "@/components/ui/table-sort-header";
import Link from "next/link";

type JobListingsTableProps = {
  jobads: JobListing[];
  companies: Company[];
  isAdmin?: boolean;
};

export default function JobListingsTable({
  jobads,
  companies,
  isAdmin = false,
}: JobListingsTableProps) {
  const router = useRouter();
  const [searchquery, setSearchquery] = useState("");
  const [positiontype, setPositiontype] = useState("all");
  const [industrytype, setIndustrytype] = useState("all");
  const [years, setYears] = useState<number[]>([]);
  const [checked, setChecked] = useState<boolean[]>([
    false,
    false,
    false,
    false,
    false,
  ]);

  // State for delete confirmation dialog
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [jobToDelete, setJobToDelete] = useState<JobListing | null>(null);

  // tRPC mutation for deleting a job
  const deleteJobMutation = trpc.jobs.deleteJob.useMutation({
    onSuccess: () => {
      toast.success("Stillingsannonse slettet");
      // Refresh the page to update the list
      router.refresh();
    },
    onError: (error) => {
      toast.error(`Feil ved sletting: ${error.message}`);
    },
  });

  const industry = [
    "Bygg",
    "Energi",
    "Finans",
    "Økonomi",
    "Forsikring",
    "Forskning",
    "Industri",
    "IT",
    "Konsulent",
    "Logistikk",
    "Media",
    "Offentlig",
    "Petroleum",
    "Shipping",
  ];

  // Position types for filter
  const positionTypes = [
    { value: "all", label: "Alle stillingstitler" },
    { value: "Fast stilling", label: "Fast stilling" },
    { value: "Deltid", label: "Deltid" },
    { value: "Internship", label: "Internship" },
    { value: "Trainee", label: "Trainee" },
    { value: "Annet", label: "Annet" },
  ];

  // Industry types for filter
  const industryTypes = [
    { value: "all", label: "Alle bransjer" },
    ...industry.map((ind) => ({ value: ind, label: ind })),
  ];

  // Filter configuration for the toolbar
  const filterConfig = [
    {
      id: "positionType",
      label: "Stillingstype",
      value: positiontype,
      setValue: setPositiontype,
      options: positionTypes,
    },
    {
      id: "industryType",
      label: "Bransje",
      value: industrytype,
      setValue: setIndustrytype,
      options: industryTypes,
    },
    {
      id: "yearLevel",
      label: "Årstrinn",
      value: "all", // This is not used for multi-select
      setValue: (value: string) => {
        if (value === "all") {
          setYears([]);
          setChecked([false, false, false, false, false]);
        }
      },
      multiSelect: true,
      selectedValues: years.map((y) => y.toString()),
      onToggleOption: (value: string) => {
        const yearNum = parseInt(value);
        if (!isNaN(yearNum)) {
          handleyear(yearNum);
        }
      },
      options: [
        { value: "all", label: "Alle årstrinn" },
        ...Array.from({ length: 5 }, (_, i) => i + 1).map((year) => ({
          value: year.toString(),
          label: `${year}. årstrinn`,
        })),
      ],
    },
  ];

  // Helper functions
  function getCompanyLogo(companyId: number | null) {
    if (!companyId) {
      console.log("No company ID provided");
      return null;
    }

    console.log(
      "Looking for company with ID:",
      companyId,
      "Type:",
      typeof companyId
    );
    console.log("Available companies:", companies);

    // Try to find by exact match first
    const companyById = companies.find((c) => c.id === companyId);
    if (companyById) {
      console.log("Found company by ID:", companyById);
      return companyById.logo_url || null;
    }

    // Try to find by org_number
    const companyByOrgNumber = companies.find(
      (c) => c.org_number === companyId
    );
    if (companyByOrgNumber) {
      console.log("Found company by org_number:", companyByOrgNumber);
      return companyByOrgNumber.logo_url || null;
    }

    // Try to find by string comparison (in case of type mismatch)
    const companyByStringMatch = companies.find(
      (c) =>
        String(c.id) === String(companyId) ||
        String(c.org_number) === String(companyId)
    );
    if (companyByStringMatch) {
      console.log("Found company by string comparison:", companyByStringMatch);
      return companyByStringMatch.logo_url || null;
    }

    console.log("No company found for ID:", companyId);
    return null;
  }

  function getCompanyName(companyId: number | null) {
    if (!companyId) return "Unknown Company";

    // Try to find by exact match first
    const companyById = companies.find((c) => c.id === companyId);
    if (companyById) {
      return companyById.company_name || "Unknown Company";
    }

    // Try to find by org_number
    const companyByOrgNumber = companies.find(
      (c) => c.org_number === companyId
    );
    if (companyByOrgNumber) {
      return companyByOrgNumber.company_name || "Unknown Company";
    }

    // Try to find by string comparison (in case of type mismatch)
    const companyByStringMatch = companies.find(
      (c) =>
        String(c.id) === String(companyId) ||
        String(c.org_number) === String(companyId)
    );
    if (companyByStringMatch) {
      return companyByStringMatch.company_name || "Unknown Company";
    }

    return "Unknown Company";
  }

  function formatDeadline(deadline: string | null) {
    if (!deadline) return "Ingen frist";
    try {
      return new Date(deadline).toLocaleDateString("no-NO", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      });
    } catch (error) {
      console.error("Error formatting deadline:", error);
      return "Ingen frist";
    }
  }

  const handleyear = (year: number) => {
    if (years.includes(year)) {
      setYears(years.filter((y) => y !== year));
      const updatedCheckedYears = [...checked];
      updatedCheckedYears[year - 1] = !updatedCheckedYears[year - 1];
      setChecked(updatedCheckedYears);
    } else {
      setYears([...years, year]);
      const updatedCheckedYears = [...checked];
      updatedCheckedYears[year - 1] = !updatedCheckedYears[year - 1];
      setChecked(updatedCheckedYears);
    }
  };

  function resetFilters() {
    setPositiontype("all");
    setIndustrytype("all");
    setYears([]);
    setSearchquery("");
    setChecked([false, false, false, false, false]);
  }

  // Filter jobs based on all criteria
  const filteredJobs = useMemo(() => {
    return jobads.filter((jobad) => {
      // Check each filter condition and combine them dynamically
      const matchesPosition =
        positiontype === "all" || !positiontype
          ? true
          : jobad.position === positiontype;

      // Enhanced search query to check multiple fields
      const matchesSearchQuery = searchquery
        ? // Check header
          (jobad.header?.toLowerCase().includes(searchquery.toLowerCase()) ??
            false) ||
          // Check position
          (jobad.position?.toLowerCase().includes(searchquery.toLowerCase()) ??
            false) ||
          // Check location
          (jobad.location?.toLowerCase().includes(searchquery.toLowerCase()) ??
            false) ||
          // Check company name
          getCompanyName(jobad.company)
            .toLowerCase()
            .includes(searchquery.toLowerCase())
        : true;

      const matchesIndustry =
        industrytype === "all" || !industrytype
          ? true
          : (jobad.industry?.includes(industrytype) ?? false);
      const matchesYear =
        years.length > 0
          ? (jobad.year_level?.some((year: number) => years.includes(year)) ??
            false)
          : true;

      // Only include job ads that match all active filters
      return (
        matchesPosition && matchesSearchQuery && matchesIndustry && matchesYear
      );
    });
  }, [jobads, positiontype, searchquery, industrytype, years]);

  // Define columns for the data table
  const columns: ColumnDef<JobListing>[] = useMemo(
    () => [
      {
        accessorKey: "company",
        header: ({ column }) => (
          <TableSortHeader column={column} title="Bedrift" />
        ),
        cell: ({ row }: CellContext<JobListing, unknown>) => {
          const companyId = row.getValue("company") as number | null;
          const logoUrl = getCompanyLogo(companyId);
          console.log("Logo URL for company", companyId, ":", logoUrl);

          return (
            <div className="py-4 flex items-center">
              {logoUrl ? (
                <div className="w-10 h-10 relative">
                  <Image
                    src={logoUrl}
                    alt={getCompanyName(companyId)}
                    fill
                    style={{ objectFit: "contain" }}
                    className="rounded-md"
                    onError={(e) => {
                      console.error("Error loading image:", logoUrl);
                      // Fallback to initials on error
                      e.currentTarget.style.display = "none";
                      const parent = e.currentTarget.parentElement;
                      if (parent) {
                        parent.innerHTML = `<div class="w-10 h-10 bg-gray-100 rounded-md flex items-center justify-center text-gray-500 text-xs">${getCompanyName(companyId).substring(0, 2).toUpperCase()}</div>`;
                      }
                    }}
                  />
                </div>
              ) : (
                <div className="w-10 h-10 bg-gray-100 rounded-md flex items-center justify-center text-gray-500 text-xs">
                  {getCompanyName(companyId).substring(0, 2).toUpperCase()}
                </div>
              )}
            </div>
          );
        },
      },
      {
        accessorKey: "header",
        header: ({ column }) => (
          <TableSortHeader column={column} title="Stilling" />
        ),
        cell: ({ row }: { row: Row<JobListing> }) => {
          return (
            <div className="font-medium text-base py-4">
              {row.getValue("header") as string}
            </div>
          );
        },
      },
      {
        accessorKey: "location",
        header: ({ column }) => (
          <TableSortHeader column={column} title="Sted" />
        ),
        cell: ({ row }: { row: Row<JobListing> }) => {
          return (
            <div className="py-4 flex items-center">
              <MapPin className="h-4 w-4 mr-2 text-gray-500" />
              <span>{row.getValue("location") as string}</span>
            </div>
          );
        },
      },
      {
        accessorKey: "position",
        header: ({ column }) => (
          <TableSortHeader column={column} title="Type" />
        ),
        cell: ({ row }: { row: Row<JobListing> }) => {
          return (
            <div className="py-4">
              <Badge
                variant="outline"
                className="px-3 py-1 text-sm border-gray-300 text-gray-700"
              >
                {row.getValue("position") as string}
              </Badge>
            </div>
          );
        },
      },
      {
        accessorKey: "deadline",
        header: ({ column }) => (
          <TableSortHeader column={column} title="Søknadsfrist" />
        ),
        cell: ({ row }: { row: Row<JobListing> }) => {
          const deadline = row.getValue("deadline") as string | null;
          return (
            <div className="py-4">
              <div className="flex items-center">
                <Calendar className="h-4 w-4 mr-2 text-gray-500" />
                <span>{formatDeadline(deadline)}</span>
              </div>
            </div>
          );
        },
      },
      // Add actions column for admin users
      ...(isAdmin
        ? [
            {
              id: "actions",
              cell: ({ row }: { row: Row<JobListing> }) => {
                const job = row.original as JobListing;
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
                          onClick={(e) => handleDeleteClick(e, job)}
                        >
                          <Trash2 className="mr-2 h-4 w-4" />
                          Slett
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                );
              },
            },
          ]
        : []),
    ],
    [isAdmin]
  );

  // Handle row click to navigate to job details
  const handleRowClick = (job: JobListing) => {
    router.push(`/karriere/${job.id}`);
  };

  // Function to handle delete button click
  const handleDeleteClick = (e: React.MouseEvent, job: JobListing) => {
    e.stopPropagation(); // Prevent row click event
    setJobToDelete(job);
    setDeleteDialogOpen(true);
  };

  // Function to confirm deletion
  const confirmDelete = () => {
    if (jobToDelete && jobToDelete.id) {
      deleteJobMutation.mutate(jobToDelete.id);
    }
    setDeleteDialogOpen(false);
    setJobToDelete(null);
  };

  return (
    <div className="flex flex-col w-full min-h-screen items-center bg-white pt-16">
      <div className="container mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-tpBlue">Stillingsannonser</h2>
          {isAdmin && (
            <Link href="/karriere/ny">
              <Button className="flex items-center gap-2 bg-tpBlue hover:bg-tpPink">
                <Plus className="h-4 w-4" />
                Ny stillingsannonse
              </Button>
            </Link>
          )}
        </div>

        {/* Filter Toolbar */}
        <FilterToolbar
          searchQuery={searchquery}
          setSearchQuery={setSearchquery}
          filters={filterConfig}
          resetFilters={resetFilters}
          searchPlaceholder="Søk etter stillinger..."
        />

        {/* Job Listings Table */}
        <div className="bg-white rounded-lg">
          <DataTable
            columns={columns}
            data={filteredJobs}
            onRowClick={handleRowClick}
          />
        </div>

        {/* Delete Confirmation Dialog */}
        <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Er du sikker?</AlertDialogTitle>
              <AlertDialogDescription>
                Dette vil permanent slette stillingsannonsen
                {jobToDelete ? ` "${jobToDelete.header}"` : ""}. Denne
                handlingen kan ikke angres.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Avbryt</AlertDialogCancel>
              <AlertDialogAction
                onClick={confirmDelete}
                className="bg-red-600 hover:bg-red-700"
              >
                Slett
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </div>
  );
}
