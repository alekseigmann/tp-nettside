"use client";

import { useState, useMemo, useEffect } from "react";
import useEvents from "@/hooks/useEvents";
import useGroups from "@/hooks/useGroups";
import { Event } from "@/app/global";
import Link from "next/link";
import Image from "next/image";
import { format } from "date-fns";
import { nb } from "date-fns/locale";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { HoverEffect } from "@/components/ui/card-hover-effect";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar, Clock, MapPin, Info, Building } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { createClient } from "@/utils/supabase/client";

// Type for Company data
type Company = {
  id: number;
  org_number: number;
  company_name: string;
  logo_url: string | null;
};

export default function Arrangementer() {
  const { events, eventsLoading, eventPools, poolsLoading } = useEvents();
  const [selectedLine, setSelectedLine] = useState<string | null>(null);
  const [companies, setCompanies] = useState<Map<number, Company>>(new Map());
  const [companiesLoading, setCompaniesLoading] = useState(true);

  // Fetch companies data
  useEffect(() => {
    const fetchCompanies = async () => {
      const supabase = createClient();
      const { data, error } = await supabase.from("Company").select("*");

      if (error) {
        console.error("Error fetching companies:", error);
        setCompaniesLoading(false);
        return;
      }

      // Create a map of company ID to company data
      const companyMap = new Map<number, Company>();
      data.forEach((company: Company) => {
        // Store by both id and org_number to ensure we can find it either way
        companyMap.set(company.id, company);
        if (company.org_number) {
          companyMap.set(company.org_number, company);
        }
        console.log(
          `Added company: ${company.company_name}, ID: ${company.id}, Org: ${company.org_number}`
        );
      });

      setCompanies(companyMap);
      setCompaniesLoading(false);
    };

    fetchCompanies();
  }, []);

  // Fetch study programs using the useGroups hook
  const { getStudyPrograms } = useGroups();
  const { data: studyPrograms, isLoading: programsLoading } =
    getStudyPrograms();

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

  // Get study program names for each event
  const eventToStudyProgramNames = useMemo(() => {
    if (!eventPools || !studyPrograms) return new Map<number, string[]>();

    const map = new Map<number, string[]>();

    eventPools.forEach((pool) => {
      if (
        pool.event &&
        pool.Group &&
        typeof pool.Group === "object" &&
        "name" in pool.Group
      ) {
        if (!map.has(pool.event)) {
          map.set(pool.event, []);
        }
        const name = pool.Group.name as string;
        map.get(pool.event)?.push(name);
      }
    });

    return map;
  }, [eventPools, studyPrograms]);

  // Filter events based on selected line
  const filteredEvents = useMemo(() => {
    if (!events) return [];
    if (!selectedLine) return events;

    // Find the study program ID that matches the selected line name
    const selectedProgram = studyPrograms?.find(
      (program) => program.name === selectedLine
    );
    if (!selectedProgram) return events;

    // Filter events that are associated with the selected study program
    return events.filter((event) => {
      const programIds = eventToStudyProgramMap.get(event.id);
      // If the event has no associated programs, show it for all
      if (!programIds || programIds.size === 0) return true;
      // Otherwise, check if the event is associated with the selected program
      return programIds.has(selectedProgram.id);
    });
  }, [events, selectedLine, studyPrograms, eventToStudyProgramMap]);

  // Format events for the HoverEffect component
  const formattedEvents = useMemo(() => {
    if (!filteredEvents) return [];

    return filteredEvents.map((event: Event) => {
      // Get company data for this event - use the company ID to look up in our map
      const companyData = event.company ? companies.get(event.company) : null;

      // Format date and time
      const dateString = event.start_time
        ? format(new Date(event.start_time), "d. MMMM yyyy", { locale: nb })
        : "";

      const timeString = event.start_time
        ? `${format(new Date(event.start_time), "'kl.' HH:mm", { locale: nb })}${
            event.end_time
              ? ` - ${format(new Date(event.end_time), "HH:mm", { locale: nb })}`
              : ""
          }`
        : "";

      // Create description with location and time using Lucide icons
      let description = "";

      // Add a shortened version of the event description
      if (event.description) {
        const shortDesc = event.description.substring(0, 150);
        description += `${shortDesc}${event.description.length > 150 ? "..." : ""}`;
      }

      // Create a custom component with icons and company logo
      const CustomComponent = () => (
        <div className="flex flex-col h-full relative">
          {companyData && companyData.logo_url && (
            <div className="absolute top-1 right-1 z-10">
              <img
                src={companyData.logo_url}
                alt={`${companyData.company_name} logo`}
                className="h-8 w-auto max-w-[70px] object-contain"
              />
            </div>
          )}

          <div className="flex-grow">
            {/* Title with company name if no logo */}
            {companyData && !companyData.logo_url && (
              <div className="flex items-center gap-2 mb-4">
                <Building className="h-4 w-4 text-gray-500" />
                <span className="text-gray-600">
                  {companyData.company_name}
                </span>
              </div>
            )}

            {dateString && (
              <div className="flex items-center gap-2 mb-2">
                <Calendar className="h-4 w-4 text-gray-500" />
                <span className="text-gray-600">{dateString}</span>
              </div>
            )}

            {timeString && (
              <div className="flex items-center gap-2 mb-2">
                <Clock className="h-4 w-4 text-gray-500" />
                <span className="text-gray-600">{timeString}</span>
              </div>
            )}

            {event.location && (
              <div className="flex items-center gap-2 mb-4">
                <MapPin className="h-4 w-4 text-gray-500" />
                <span className="text-gray-600">{event.location}</span>
              </div>
            )}

            {description && (
              <p className="text-gray-600 mt-4 line-clamp-3">{description}</p>
            )}
          </div>
        </div>
      );

      return {
        title: event.title || "Arrangement", // Provide a default title if null
        description: description,
        link: `/arrangementer/${event.id}`,
        customComponent: CustomComponent,
        event: event,
      };
    });
  }, [filteredEvents, companies]);

  const isLoading =
    eventsLoading || poolsLoading || programsLoading || companiesLoading;

  return (
    <div className="flex flex-col items-center min-h-screen bg-white pt-16 md:pt-20">
      <div className="w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-tpBlue mb-4">Arrangementer</h1>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Utforsk kommende arrangementer og meld deg på for å møte potensielle
            arbeidsgivere og utvide ditt nettverk.
          </p>
        </div>

        <div className="flex flex-wrap justify-center gap-3 mb-10">
          {programsLoading ? (
            <div className="flex space-x-2">
              {[1, 2, 3, 4, 5].map((i) => (
                <Skeleton key={i} className="h-10 w-20 rounded-full" />
              ))}
            </div>
          ) : (
            studyPrograms?.map((program) => (
              <Button
                key={program.id}
                variant={selectedLine === program.name ? "default" : "outline"}
                className={`rounded-full px-6 py-2 ${
                  selectedLine === program.name
                    ? "bg-tpBlue hover:bg-tpBlue/90"
                    : "border-2 hover:bg-gray-50"
                }`}
                onClick={() =>
                  setSelectedLine(
                    selectedLine === program.name ? null : program.name
                  )
                }
              >
                {program.name}
              </Button>
            ))
          )}
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <Card key={i} className="overflow-hidden">
                <CardHeader className="pb-2">
                  <Skeleton className="h-6 w-3/4 mb-2" />
                  <Skeleton className="h-4 w-1/2" />
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-2/3" />
                  </div>
                </CardContent>
                <CardFooter>
                  <Skeleton className="h-10 w-full" />
                </CardFooter>
              </Card>
            ))}
          </div>
        ) : filteredEvents && filteredEvents.length > 0 ? (
          <div className="w-full">
            <HoverEffect items={formattedEvents} className="gap-8 py-6" />
          </div>
        ) : (
          <div className="text-center py-16 bg-gray-50 rounded-lg border border-gray-200">
            <h3 className="text-xl font-medium text-gray-700 mb-2">
              Ingen arrangementer funnet
            </h3>
            <p className="text-gray-500">
              Det er ingen aktive arrangementer for øyeblikket.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
