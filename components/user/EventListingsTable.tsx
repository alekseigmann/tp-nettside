"use client";

import { useState, useMemo, useEffect } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import type { Company, Event } from "@/app/global";
import { DataTable } from "@/components/ui/data-table";
import { Badge } from "@/components/ui/badge";
import { ColumnDef } from "@tanstack/react-table";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Search,
  ChevronDown,
  RotateCcw,
  ArrowUpDown,
  Calendar,
  Clock,
  MapPin,
} from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { format } from "date-fns";
import { nb } from "date-fns/locale";
import FilterToolbar from "./FilterToolbar";
import useGroups from "@/hooks/useGroups";
import { TableSortHeader } from "@/components/ui/table-sort-header";

type EventListingsTableProps = {
  events: Event[];
  companies: Company[];
  eventPools?: any[]; // Add eventPools prop
};

export default function EventListingsTable({
  events,
  companies,
  eventPools = [],
}: EventListingsTableProps) {
  const router = useRouter();
  const [searchquery, setSearchquery] = useState("");
  const [eventType, setEventType] = useState("all");
  const [selectedLine, setSelectedLine] = useState<string | null>(null);

  // Fetch study programs using the useGroups hook
  const { getStudyPrograms } = useGroups();
  const { data: studyPrograms, isLoading: programsLoading } =
    getStudyPrograms();

  // Helper functions
  function getCompanyLogo(companyId: number | null) {
    if (!companyId) return null;
    const company = companies.find(
      (c) => c.id === companyId || c.org_number === companyId
    );
    return company?.logo_url || null;
  }

  function getCompanyName(companyId: number | null) {
    if (!companyId) return "Unknown Company";
    const company = companies.find(
      (c) => c.id === companyId || c.org_number === companyId
    );
    return company?.company_name || "Unknown Company";
  }

  function formatDate(dateString: string | null) {
    if (!dateString) return "Ingen dato";
    try {
      return format(new Date(dateString), "dd.MM.yyyy", { locale: nb });
    } catch (error) {
      console.error("Error formatting date:", error);
      return "Ingen dato";
    }
  }

  function formatTime(timeString: string | null) {
    if (!timeString) return "";
    try {
      return format(new Date(timeString), "HH:mm", { locale: nb });
    } catch (error) {
      console.error("Error formatting time:", error);
      return "";
    }
  }

  function resetFilters() {
    setEventType("all");
    setSelectedLine(null);
    setSearchquery("");
  }

  // Event types
  const eventTypes = [
    { value: "all", label: "Alle typer" },
    { value: "bedpres", label: "Bedriftspresentasjon" },
    { value: "workshop", label: "Workshop" },
    { value: "social", label: "Sosialt" },
    { value: "course", label: "Kurs" },
    { value: "other", label: "Annet" },
  ];

  // Create study lines options from fetched data
  const studyLineOptions = useMemo(() => {
    const options = [{ value: "all", label: "Alle studielinjer" }];

    if (studyPrograms && studyPrograms.length > 0) {
      studyPrograms.forEach((program) => {
        options.push({
          value: program.id.toString(),
          label: program.name,
        });
      });
    }

    return options;
  }, [studyPrograms]);

  // Filter configuration for the toolbar
  const filterConfig = useMemo(
    () => [
      {
        id: "eventType",
        label: "Arrangementstype",
        value: eventType,
        setValue: setEventType,
        options: eventTypes,
      },
      {
        id: "studyLine",
        label: "Studielinje",
        value: selectedLine || "all",
        setValue: (value: string) =>
          setSelectedLine(value === "all" ? null : value),
        options: studyLineOptions,
      },
    ],
    [eventType, selectedLine, studyLineOptions]
  );

  // Create a map of event IDs to their associated study program IDs
  const eventToStudyProgramMap = useMemo(() => {
    if (!eventPools) return new Map();

    const map = new Map<number, Set<number>>();

    eventPools.forEach((pool) => {
      if (pool.event && pool.permission_group) {
        if (!map.has(pool.event)) {
          map.set(pool.event, new Set());
        }
        map.get(pool.event)?.add(pool.permission_group);
      }
    });

    return map;
  }, [eventPools]);

  // Filter events based on all criteria
  const filteredEvents = useMemo(() => {
    return events.filter((event) => {
      // For event type, we'll use a custom property or just show all
      const matchesEventType = eventType === "all" ? true : true;

      // Enhanced search query to check multiple fields
      const matchesSearchQuery = searchquery
        ? // Check title
          (event.title?.toLowerCase().includes(searchquery.toLowerCase()) ??
            false) ||
          // Check location
          (event.location?.toLowerCase().includes(searchquery.toLowerCase()) ??
            false) ||
          // Check company name
          (event.company &&
            getCompanyName(event.company)
              .toLowerCase()
              .includes(searchquery.toLowerCase()))
        : true;

      // Check if the event is associated with the selected study program
      const matchesStudyProgram = selectedLine
        ? (eventToStudyProgramMap.get(event.id)?.has(parseInt(selectedLine)) ??
          false)
        : true;

      // Only include events that match all active filters
      return matchesEventType && matchesSearchQuery && matchesStudyProgram;
    });
  }, [events, eventType, searchquery, selectedLine, eventToStudyProgramMap]);

  // Define columns for the data table
  const columns: ColumnDef<Event>[] = useMemo(
    () => [
      {
        accessorKey: "company",
        header: ({ column }) => (
          <TableSortHeader column={column} title="Arrangør" />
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
        accessorKey: "title",
        header: ({ column }) => (
          <TableSortHeader column={column} title="Arrangement" />
        ),
        cell: ({ row }) => {
          return (
            <div className="font-medium text-base py-4">
              {row.getValue("title") as string}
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
        accessorKey: "start_time",
        header: ({ column }) => (
          <TableSortHeader column={column} title="Dato" />
        ),
        cell: ({ row }) => {
          const startTime = row.getValue("start_time") as string | null;
          return (
            <div className="py-4">
              <div className="flex items-center">
                <Calendar className="h-4 w-4 mr-2 text-gray-500" />
                <span>{formatDate(startTime)}</span>
              </div>
              {startTime && (
                <div className="text-sm text-muted-foreground flex items-center mt-1">
                  <Clock className="h-3 w-3 mr-2 text-gray-500" />
                  <span>{formatTime(startTime)}</span>
                </div>
              )}
            </div>
          );
        },
      },
      {
        accessorKey: "active",
        header: ({ column }) => (
          <TableSortHeader column={column} title="Status" />
        ),
        cell: ({ row }) => {
          const isActive = row.getValue("active") as boolean;
          return (
            <div className="py-4">
              <Badge
                variant={isActive ? "default" : "outline"}
                className={`capitalize ${isActive ? "bg-green-100 text-green-800 hover:bg-green-100" : "border-gray-300 text-gray-500"}`}
              >
                {isActive ? "Aktiv" : "Inaktiv"}
              </Badge>
            </div>
          );
        },
      },
    ],
    []
  );

  const handleRowClick = (event: Event) => {
    router.push(`/arrangementer/${event.id}`);
  };

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Filter Toolbar */}
      <FilterToolbar
        searchQuery={searchquery}
        setSearchQuery={setSearchquery}
        filters={filterConfig}
        resetFilters={resetFilters}
        searchPlaceholder="Søk etter arrangementer..."
      />

      {/* Events table */}
      <div className="bg-white rounded-lg">
        <DataTable
          columns={columns}
          data={filteredEvents}
          onRowClick={handleRowClick}
        />
      </div>
    </div>
  );
}
