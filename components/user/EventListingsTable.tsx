"use client";

import type { Company } from "@/app/global";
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
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { trpc } from "@/server/api/trpc/client";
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
  Utensils,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import EventFilter from "./EventFilter";
import { CellContext, ColumnDef, Row } from "@tanstack/react-table";
import { TableSortHeader } from "../ui/table-sort-header";

interface Event {
  id: number;
  title: string;
  start_time: string;
  location: string;
  restaurant: string;
  food_location: string;
  company: number;
  active?: boolean;
  type?: string; // Add type for filtering
}

type EventListingsTableProps = {
  events: Event[];
  companies: Company[];
  eventPools?: any[];
  isAdmin?: boolean;
};

const EventCard = ({
  event,
  company,
  onEventClick,
  isAdmin,
  onDeleteClick,
  onEditClick,
}: {
  event: Event;
  company: Company;
  onEventClick: () => void;
  isAdmin?: boolean;
  onDeleteClick?: (e: React.MouseEvent) => void;
  onEditClick?: (e: React.MouseEvent) => void;
}) => {
  return (
    <div
      className="bg-white rounded-lg p-6 mb-4 shadow-sm hover:shadow-md transition-shadow cursor-pointer"
      onClick={onEventClick}
    >
      <div className="flex justify-between items-start">
        <div className="flex-1">
          <div className="flex items-center gap-4">
            <div className="w-8">
              <Image
                src="/logo/teknologiporten_rod.png"
                alt="Teknologiporten"
                width={32}
                height={48}
                className="object-contain"
              />
            </div>
            <div>
              <h3 className="text-lg font-medium mb-2">
                Bedriftspresentasjon med
              </h3>
              <h2 className="text-xl font-bold mb-4">{company.company_name}</h2>

              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4" />
                  <span>
                    {format(
                      new Date(event.start_time),
                      "dd.MM.yyyy 'kl' HH:mm",
                      { locale: nb }
                    )}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4" />
                  <span>{event.location}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Utensils className="h-4 w-4" />
                  <span>{event.restaurant}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="flex flex-col items-end gap-4">
          <div className="w-32">
            {company.logo_url ? (
              <Image
                src={company.logo_url}
                alt={company.company_name}
                width={128}
                height={64}
                className="object-contain"
              />
            ) : (
              <div className="w-32 h-16 bg-gray-100 flex items-center justify-center rounded">
                <span className="text-gray-400 text-sm">
                  {company.company_name.substring(0, 2).toUpperCase()}
                </span>
              </div>
            )}
          </div>
          {isAdmin && (
            <div onClick={(e) => e.stopPropagation()}>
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
                    onClick={onEditClick}
                  >
                    <PencilIcon className="mr-2 h-4 w-4" />
                    Rediger
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    className="text-red-600 cursor-pointer"
                    onClick={onDeleteClick}
                  >
                    <Trash2 className="mr-2 h-4 w-4" />
                    Slett
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default function EventListingsTable({
  events,
  companies,
  eventPools = [],
  isAdmin = false,
}: EventListingsTableProps) {
  const router = useRouter();
  const [searchquery, setSearchquery] = useState("");
  const [selectedYear, setSelectedYear] = useState("");
  const [selectedLine, setSelectedLine] = useState<string | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [eventToDelete, setEventToDelete] = useState<Event | null>(null);

  function getCompanyLogo(companyId: number | null) {
    if (!companyId) return null;
    const company = companies.find(
      (c) => c.id === companyId || c.org_number === companyId
    );
    return company?.logo_url || null;
  }

  function formatDate(dateString: string | null) {
    if (!dateString) return "";
    const date = new Date(dateString);
    return format(date, "dd.MM.yyyy", { locale: nb });
  }

  function formatTime(dateString: string | null) {
    if (!dateString) return "";
    const date = new Date(dateString);
    return format(date, "HH:mm", { locale: nb });
  }

  const deleteEventMutation = trpc.events.deleteEvent.useMutation({
    onSuccess: () => {
      toast.success("Arrangement slettet");
      router.refresh();
    },
    onError: (error: { message: any }) => {
      toast.error(`Feil ved sletting: ${error.message}`);
    },
  });

  const handleDeleteClick = (e: React.MouseEvent, event: Event) => {
    e.stopPropagation();
    setEventToDelete(event);
    setDeleteDialogOpen(true);
  };

  const confirmDelete = () => {
    if (eventToDelete?.id) {
      deleteEventMutation.mutate(eventToDelete.id);
    }
    setDeleteDialogOpen(false);
    setEventToDelete(null);
  };

  function getCompanyName(companyId: number | null) {
    if (!companyId) return "Unknown Company";
    const company = companies.find(
      (c) => c.id === companyId || c.org_number === companyId
    );
    return company?.company_name || "Unknown Company";
  }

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

  const filteredEvents = useMemo(() => {
    return events.filter((event) => {
      const matchesSearchQuery = searchquery
        ? (event.title?.toLowerCase().includes(searchquery.toLowerCase()) ??
            false) ||
          (event.location?.toLowerCase().includes(searchquery.toLowerCase()) ??
            false) ||
          (event.company &&
            getCompanyName(event.company)
              .toLowerCase()
              .includes(searchquery.toLowerCase()))
        : true;

      const matchesLine = selectedLine
        ? selectedLine === "Alle"
          ? true
          : selectedLine === event.type
        : true;

      const matchesYear = selectedYear
        ? new Date(event.start_time).getFullYear().toString() === selectedYear
        : true;

      // Now actually use all of the matches!
      return matchesSearchQuery && matchesLine && matchesYear;
    });
  }, [events, searchquery, selectedLine, selectedYear]);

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
    <div className="flex gap-8 p-8 bg-gray-50">
      {/* New EventFilter Component */}
      <EventFilter
        searchQuery={searchquery}
        setSearchQuery={setSearchquery}
        selectedYear={selectedYear}
        setSelectedYear={setSelectedYear}
        selectedLine={selectedLine}
        setSelectedLine={setSelectedLine}
      />

      {/* Main Content */}
      <div className="flex-1">
        {isAdmin && (
          <div className="mb-6">
            <Link href="/arrangementer/ny">
              <Button className="flex items-center gap-2">
                <Plus className="h-4 w-4" />
                Nytt arrangement
              </Button>
            </Link>
          </div>
        )}

        <div className="space-y-4">
          {filteredEvents.map((event) => {
            const company = companies.find(
              (c) => c.id === event.company || c.org_number === event.company
            );
            if (!company) return null;

            return (
              <EventCard
                key={event.id}
                event={event}
                company={company}
                isAdmin={isAdmin}
                onEventClick={() => handleRowClick(event)}
                onDeleteClick={(e) => handleDeleteClick(e, event)}
                onEditClick={(e) => {
                  e.stopPropagation();
                  router.push(`/arrangementer/${event.id}/rediger`);
                }}
              />
            );
          })}
        </div>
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
