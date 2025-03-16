"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import type { Company, JobListing } from "@/app/global";
import { DataTable } from "@/components/ui/data-table";
import { Badge } from "@/components/ui/badge";
import { ColumnDef } from "@tanstack/react-table";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, ChevronDown, RotateCcw, ArrowUpDown } from "lucide-react";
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
    return new Date(deadline).toLocaleDateString("no-NO", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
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
        header: ({ column }) => {
          return (
            <Button
              variant="ghost"
              onClick={() =>
                column.toggleSorting(column.getIsSorted() === "asc")
              }
              className="hover:bg-transparent"
            >
              Bedrift
              <ArrowUpDown className="ml-2 h-4 w-4" />
            </Button>
          );
        },
        cell: ({ row }) => {
          const companyId = row.getValue("company") as number | null;
          return (
            <div className="flex items-center gap-4 py-3">
              <div className="w-16 h-16 flex items-center justify-center">
                {getCompanyLogo(companyId) ? (
                  <img
                    src={getCompanyLogo(companyId) || ""}
                    alt={getCompanyName(companyId)}
                    className="max-h-16 max-w-16 object-contain"
                  />
                ) : (
                  <div className="w-16 h-16 bg-muted flex items-center justify-center rounded-md">
                    <span className="text-lg font-semibold">
                      {getCompanyName(companyId).substring(0, 2).toUpperCase()}
                    </span>
                  </div>
                )}
              </div>
              <div className="font-medium text-base">
                {getCompanyName(companyId)}
              </div>
            </div>
          );
        },
      },
      {
        accessorKey: "header",
        header: ({ column }) => {
          return (
            <Button
              variant="ghost"
              onClick={() =>
                column.toggleSorting(column.getIsSorted() === "asc")
              }
              className="hover:bg-transparent"
            >
              Stilling
              <ArrowUpDown className="ml-2 h-4 w-4" />
            </Button>
          );
        },
        cell: ({ row }) => {
          return (
            <div className="font-medium text-base py-3">
              {row.getValue("header") as string}
            </div>
          );
        },
      },
      {
        accessorKey: "location",
        header: ({ column }) => {
          return (
            <Button
              variant="ghost"
              onClick={() =>
                column.toggleSorting(column.getIsSorted() === "asc")
              }
              className="hover:bg-transparent"
            >
              Sted
              <ArrowUpDown className="ml-2 h-4 w-4" />
            </Button>
          );
        },
        cell: ({ row }) => {
          return (
            <div className="py-3">{row.getValue("location") as string}</div>
          );
        },
      },
      {
        accessorKey: "position",
        header: ({ column }) => {
          return (
            <Button
              variant="ghost"
              onClick={() =>
                column.toggleSorting(column.getIsSorted() === "asc")
              }
              className="hover:bg-transparent"
            >
              Type
              <ArrowUpDown className="ml-2 h-4 w-4" />
            </Button>
          );
        },
        cell: ({ row }) => {
          return (
            <div className="py-3">
              <Badge variant="outline" className="px-3 py-1 text-sm">
                {row.getValue("position") as string}
              </Badge>
            </div>
          );
        },
      },
      {
        accessorKey: "deadline",
        header: ({ column }) => {
          return (
            <Button
              variant="ghost"
              onClick={() =>
                column.toggleSorting(column.getIsSorted() === "asc")
              }
              className="hover:bg-transparent"
            >
              Søknadsfrist
              <ArrowUpDown className="ml-2 h-4 w-4" />
            </Button>
          );
        },
        cell: ({ row }) => {
          return (
            <div className="py-3">
              {formatDeadline(row.getValue("deadline") as string | null)}
            </div>
          );
        },
      },
    ],
    [companies]
  );

  // Handle row click to navigate to job details
  const handleRowClick = (job: JobListing) => {
    router.push(`/karriere/${job.id}`);
  };

  return (
    <div className="flex flex-col w-full min-h-screen items-center bg-white pt-16">
      <div className="container mx-auto px-4 py-8">
        {/* Search and Filter Bar */}
        <div className="mb-8 flex items-center justify-between">
          <div className="flex items-center w-[400px] bg-white rounded-md border border-gray-200 px-3">
            <Search className="text-gray-400 mr-2 h-5 w-5" />
            <Input
              onChange={(e) => setSearchquery(e.target.value)}
              value={searchquery}
              placeholder="Filter stillinger..."
              className="border-0 bg-transparent focus-visible:ring-0 focus-visible:ring-offset-0 h-10"
            />
          </div>
          <div className="flex items-center gap-2">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="outline"
                  className="bg-white border-gray-200 hover:bg-gray-50"
                >
                  Stillingstype
                  <ChevronDown className="ml-2 h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-[200px]">
                <DropdownMenuCheckboxItem
                  checked={positiontype === "all"}
                  onCheckedChange={() => setPositiontype("all")}
                >
                  Alle stillingstitler
                </DropdownMenuCheckboxItem>
                <DropdownMenuCheckboxItem
                  checked={positiontype === "Fast stilling"}
                  onCheckedChange={() =>
                    setPositiontype(
                      positiontype === "Fast stilling" ? "all" : "Fast stilling"
                    )
                  }
                >
                  Fast stilling
                </DropdownMenuCheckboxItem>
                <DropdownMenuCheckboxItem
                  checked={positiontype === "Deltid"}
                  onCheckedChange={() =>
                    setPositiontype(
                      positiontype === "Deltid" ? "all" : "Deltid"
                    )
                  }
                >
                  Deltid
                </DropdownMenuCheckboxItem>
                <DropdownMenuCheckboxItem
                  checked={positiontype === "Internship"}
                  onCheckedChange={() =>
                    setPositiontype(
                      positiontype === "Internship" ? "all" : "Internship"
                    )
                  }
                >
                  Internship
                </DropdownMenuCheckboxItem>
                <DropdownMenuCheckboxItem
                  checked={positiontype === "Trainee"}
                  onCheckedChange={() =>
                    setPositiontype(
                      positiontype === "Trainee" ? "all" : "Trainee"
                    )
                  }
                >
                  Trainee
                </DropdownMenuCheckboxItem>
                <DropdownMenuCheckboxItem
                  checked={positiontype === "Annet"}
                  onCheckedChange={() =>
                    setPositiontype(positiontype === "Annet" ? "all" : "Annet")
                  }
                >
                  Annet
                </DropdownMenuCheckboxItem>
              </DropdownMenuContent>
            </DropdownMenu>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="outline"
                  className="bg-white border-gray-200 hover:bg-gray-50"
                >
                  Årstrinn
                  <ChevronDown className="ml-2 h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-[200px]">
                {[1, 2, 3, 4, 5].map((year) => (
                  <DropdownMenuCheckboxItem
                    key={year}
                    checked={checked[year - 1]}
                    onCheckedChange={() => handleyear(year)}
                  >
                    {year}. årstrinn
                  </DropdownMenuCheckboxItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="outline"
                  className="bg-white border-gray-200 hover:bg-gray-50"
                >
                  Bransje
                  <ChevronDown className="ml-2 h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="end"
                className="w-[200px] max-h-[300px] overflow-y-auto"
              >
                <DropdownMenuCheckboxItem
                  checked={industrytype === "all"}
                  onCheckedChange={() => setIndustrytype("all")}
                >
                  Alle bransjer
                </DropdownMenuCheckboxItem>
                {industry.map((ind) => (
                  <DropdownMenuCheckboxItem
                    key={ind}
                    checked={industrytype === ind}
                    onCheckedChange={() =>
                      setIndustrytype(industrytype === ind ? "all" : ind)
                    }
                  >
                    {ind}
                  </DropdownMenuCheckboxItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>

            {(searchquery ||
              positiontype !== "all" ||
              industrytype !== "all" ||
              years.length > 0) && (
              <Button
                variant="outline"
                className="bg-white border-gray-200 hover:bg-gray-50"
                onClick={resetFilters}
              >
                <RotateCcw className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>

        {/* Job Listings Table */}
        <div className="bg-white">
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
