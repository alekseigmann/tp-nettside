"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import type { Company, JobListing } from "@/app/global";
import { DataTable } from "@/components/ui/data-table";
import { Badge } from "@/components/ui/badge";
import { ColumnDef } from "@tanstack/react-table";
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
} from "@/components/ui/dropdown-menu";
import FilterToolbar from "./FilterToolbar";
import { TableSortHeader } from "@/components/ui/table-sort-header";

type JobListingsTableProps = {
  jobads: JobListing[];
  companies: Company[];
};

export default function JobListingsTable({
  jobads,
  companies,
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
    if (!companyId) return null;
    const company = companies.find((c) => c.org_number === companyId);
    return company?.logo_url || null;
  }

  function getCompanyName(companyId: number | null) {
    if (!companyId) return "Unknown Company";
    const company = companies.find((c) => c.org_number === companyId);
    return company?.company_name || "Unknown Company";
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
        cell: ({ row }) => {
          const companyId = row.getValue("company") as number | null;
          const logoUrl = getCompanyLogo(companyId);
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
        cell: ({ row }) => {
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
        cell: ({ row }) => {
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
        cell: ({ row }) => {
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
        cell: ({ row }) => {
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
    ],
    []
  );

  // Handle row click to navigate to job details
  const handleRowClick = (job: JobListing) => {
    router.push(`/karriere/${job.id}`);
  };

  return (
    <div className="flex flex-col w-full min-h-screen items-center bg-white pt-16">
      <div className="container mx-auto px-4 py-8">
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
      </div>
    </div>
  );
}
