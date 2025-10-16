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
  MapPin,
  MoreVertical,
  PencilIcon,
  Plus,
  Trash2,
  Utensils,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState, useEffect } from "react";
import { toast } from "sonner";
import EventFilter from "./EventFilter";

interface Event {
  id: number;
  title: string;
  start_time: string;
  location: string;
  restaurant: string;
  food_location: string;
  company: number;
  active?: boolean;
  type?: string;
  Student?: {
    id: string;
    firstname: string | null;
    surname: string | null;
    profile_image_url?: string | null; // ny
  } | null;
}

type EventListingsTableProps = {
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
  // Velg ansvarlig-logo: linjeforening → profile_image_url, ellers TP-logo
  const responsibleLogo =
    event.Student?.surname === null && event.Student?.profile_image_url
      ? event.Student.profile_image_url
      : "/logo/teknologiporten_rod.png";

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
                src={responsibleLogo}
                alt="Ansvarlig"
                width={32}
                height={48}
                className="object-contain"
                sizes="32px"
                loading="lazy"
              />
            </div>
            <div>
              <h3 className="text-lg font-medium mb-2">
                Bedriftspresentasjon med
              </h3>
              <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                {company.company_name}
                {isAdmin && (
                  <span
                    className={`px-4 py-2 rounded-full text-xs font-medium ${
                      event.active
                        ? "bg-green-100 text-green-800"
                        : "bg-red-100 text-red-800"
                    }`}
                  >
                    {event.active ? "Aktiv" : "Inaktiv"}
                  </span>
                )}
              </h2>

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
                sizes="128px"
                loading="lazy"
                placeholder="blur"
                blurDataURL="data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAABAAEDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAv/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/8QAFQEBAQAAAAAAAAAAAAAAAAAAAAX/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIRAxEAPwCdABmX/9k="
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
  isAdmin = false,
}: EventListingsTableProps) {
  // Check if user is admin client-side
  const { data: isAdminData, isLoading: isAdminLoading } =
    trpc.admin.isAdmin.useQuery();
  const actualIsAdmin = isAdmin || isAdminData;
  const router = useRouter();
  const [searchquery, setSearchquery] = useState("");
  const [selectedYear, setSelectedYear] = useState("");
  const [selectedLine, setSelectedLine] = useState<string | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [eventToDelete, setEventToDelete] = useState<Event | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [events, setEvents] = useState<Event[]>([]);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [eventPools, setEventPools] = useState<any[]>([]);
  const [totalPages, setTotalPages] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  // Fetch events first, then companies for those events only
  const { data: eventsData, isLoading: eventsLoading } =
    trpc.events.getPaginated.useQuery({
      page: currentPage,
      limit: 20,
    });

  // Only fetch companies that are actually used by the current events
  const eventCompanyIds =
    eventsData?.events?.map((e) => e.company).filter(Boolean) || [];
  const { data: companiesData, isLoading: companiesLoading } =
    trpc.companies.getByIds.useQuery(eventCompanyIds, {
      enabled: eventCompanyIds.length > 0,
      staleTime: 5 * 60 * 1000, // Cache for 5 minutes
    });

  // Only fetch pools when filtering is needed (lazy loading)
  const { data: poolsData, isLoading: poolsLoading } =
    trpc.events.getEventsWithPools.useQuery(undefined, {
      enabled: selectedYear !== "" || selectedLine !== null,
      staleTime: 5 * 60 * 1000, // Cache for 5 minutes
    });

  useEffect(() => {
    if (eventsData) {
      setEvents(eventsData.events);
      setTotalPages(eventsData.totalPages);
    }
    if (companiesData) {
      setCompanies(companiesData);
    }
    if (poolsData) {
      setEventPools(poolsData);
    }
    setIsLoading(eventsLoading || companiesLoading || isAdminLoading);
  }, [
    eventsData,
    companiesData,
    poolsData,
    eventsLoading,
    companiesLoading,
    isAdminLoading,
  ]);

  function getCompanyLogo(companyId: number | null) {
    if (!companyId) return null;
    const company = companies.find(
      (c) => c.id === companyId || c.org_number === companyId
    );
    return company?.logo_url || null;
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
    return events.filter((event: any) => {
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
          : selectedLine === "Teknologiporten"
            ? event.Student?.surname !== null // et faktisk navn → TP-arr
            : event.Student?.firstname === selectedLine // linjeforening
        : true;

      const matchesYear = selectedYear
        ? eventPools
            .filter((pool) => pool.event === event.id)
            .some((pool) =>
              pool.PoolPermission?.some(
                (perm: { year_restriction: number }) =>
                  `${perm.year_restriction}.` === selectedYear
              )
            )
        : true;

      return matchesSearchQuery && matchesLine && matchesYear;
    });
  }, [events, searchquery, selectedLine, selectedYear, eventPools]);

  const handleRowClick = (event: Event) => {
    router.push(`/arrangementer/${event.id}`);
  };

  const handlePageChange = (newPage: number) => {
    setCurrentPage(newPage);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (isLoading) {
    return (
      <div className="flex gap-8 p-8">
        <div className="w-64">
          <div className="animate-pulse bg-gray-200 h-96 rounded"></div>
        </div>
        <div className="flex-1">
          <div className="animate-pulse space-y-4">
            {[...Array(5)].map((_, i) => (
              <div key={`event-skeleton-${i}`} className="bg-gray-200 h-32 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex gap-8 p-8">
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
        {actualIsAdmin && (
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

            if (event.active) {
              return (
                <EventCard
                  key={event.id}
                  event={event}
                  company={company}
                  isAdmin={actualIsAdmin}
                  onEventClick={() => handleRowClick(event)}
                  onDeleteClick={(e) => handleDeleteClick(e, event)}
                  onEditClick={(e) => {
                    e.stopPropagation();
                    router.push(`/arrangementer/${event.id}/rediger`);
                  }}
                />
              );
            }

            if (isAdmin && !event.active) {
              return (
                <EventCard
                  key={event.id}
                  event={event}
                  company={company}
                  isAdmin={actualIsAdmin}
                  onEventClick={() => handleRowClick(event)}
                  onDeleteClick={(e) => handleDeleteClick(e, event)}
                  onEditClick={(e) => {
                    e.stopPropagation();
                    router.push(`/arrangementer/${event.id}/rediger`);
                  }}
                />
              );
            }
          })}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex justify-center items-center gap-2 mt-8">
            <Button
              variant="outline"
              size="sm"
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 1}
            >
              <ChevronLeft className="h-4 w-4" />
              Forrige
            </Button>

            <div className="flex gap-1">
              {[...Array(Math.min(5, totalPages))].map((_, i) => {
                const pageNum =
                  Math.max(1, Math.min(totalPages - 4, currentPage - 2)) + i;
                if (pageNum > totalPages) return null;

                return (
                  <Button
                    key={pageNum}
                    variant={pageNum === currentPage ? "default" : "outline"}
                    size="sm"
                    onClick={() => handlePageChange(pageNum)}
                    className="w-8 h-8 p-0"
                  >
                    {pageNum}
                  </Button>
                );
              })}
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage === totalPages}
            >
              Neste
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        )}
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
