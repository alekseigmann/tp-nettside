"use client";

import type { Company, Event } from "@/app/global";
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
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { TableSortHeader } from "@/components/ui/table-sort-header";
import useGroups from "@/hooks/useGroups";
import { trpc } from "@/server/api/trpc/client";
import { CellContext, ColumnDef, Row } from "@tanstack/react-table";
import { format } from "date-fns";
import { nb } from "date-fns/locale";
import {
  Calendar,
  Clock,
  MapPin,
  MoreVertical,
  PencilIcon,
  Plus,
  Trash2,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import FilterToolbar from "./FilterToolbar";

type EventListingsTableProps = {
  events: Event[];
  companies: Company[];
  eventPools?: any[];
  isAdmin?: boolean;
};

export default function EventListingsTable({
  events,
  companies,
  eventPools = [],
  isAdmin = false,
}: EventListingsTableProps) {
  const router = useRouter();
  const [searchquery, setSearchquery] = useState("");
  const [eventType, setEventType] = useState("all");
  const [selectedLine, setSelectedLine] = useState<string | null>(null);

  // State for delete confirmation dialog
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [eventToDelete, setEventToDelete] = useState<Event | null>(null);

  // tRPC mutation for deleting an event
  const deleteEventMutation = trpc.events.deleteEvent.useMutation({
    onSuccess: () => {
      toast.success("Arrangement slettet");
      // Refresh the page to update the list
      router.refresh();
    },
    onError: (error) => {
      toast.error(`Feil ved sletting: ${error.message}`);
    },
  });

  // Function to handle delete button click
  const handleDeleteClick = (e: React.MouseEvent, event: Event) => {
    e.stopPropagation(); // Prevent row click event
    setEventToDelete(event);
    setDeleteDialogOpen(true);
  };

  // Function to confirm deletion
  const confirmDelete = () => {
    if (eventToDelete && eventToDelete.id) {
      deleteEventMutation.mutate(eventToDelete.id);
    }
    setDeleteDialogOpen(false);
    setEventToDelete(null);
  };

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
        cell: ({ row }: CellContext<Event, unknown>) => {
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
        cell: ({ row }: { row: Row<Event> }) => {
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
        cell: ({ row }: { row: Row<Event> }) => {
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
        cell: ({ row }: { row: Row<Event> }) => {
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
        cell: ({ row }: { row: Row<Event> }) => {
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
      // Add actions column for admin users
      ...(isAdmin
        ? [
            {
              id: "actions",
              cell: ({ row }: { row: Row<Event> }) => {
                const event = row.original as Event;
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
                          className="cursor-pointer"
                          onClick={(e) =>
                            router.push(`/arrangementer/${event.id}/rediger`)
                          }
                        >
                          <PencilIcon className="mr-2 h-4 w-4" />
                          Rediger
                        </DropdownMenuItem>

                        <DropdownMenuItem
                          className="text-red-600 cursor-pointer"
                          onClick={(e) => handleDeleteClick(e, event)}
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

  const handleRowClick = (event: Event) => {
    router.push(`/arrangementer/${event.id}`);
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-tpBlue">Arrangementer</h2>
        {isAdmin && (
          <Link href="/arrangementer/ny">
            <Button className="flex items-center gap-2 bg-tpBlue hover:bg-tpPink">
              <Plus className="h-4 w-4" />
              Nytt arrangement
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

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Er du sikker?</AlertDialogTitle>
            <AlertDialogDescription>
              Dette vil permanent slette arrangementet
              {eventToDelete ? ` "${eventToDelete.title}"` : ""}. Denne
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
  );
}
