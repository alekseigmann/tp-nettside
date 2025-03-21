"use client";

import { useState, useEffect } from "react";
import { format } from "date-fns";
import { nb } from "date-fns/locale";
import {
  CalendarProvider,
  CalendarDate,
  CalendarDatePicker,
  CalendarMonthPicker,
  CalendarYearPicker,
  CalendarDatePagination,
  CalendarHeader,
  CalendarBody,
  CalendarItem,
  type Feature,
  type Status,
} from "@/components/ui/kibo-ui/calendar";
import { Check, Filter } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuCheckboxItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";

// Define status mappings for events
const eventStatusMap: Record<string, Status> = {
  ACTIVE: { id: "ACTIVE", name: "Pågående", color: "#2196F3" },
  UPCOMING: { id: "UPCOMING", name: "Kommende", color: "#FFC107" },
  COMPLETED: { id: "COMPLETED", name: "Gjennomført", color: "#4CAF50" },
  CANCELLED: { id: "CANCELLED", name: "Avlyst", color: "#F44336" },
};

// Helper function to safely create a date
const safeDate = (dateValue: any): Date => {
  if (!dateValue) return new Date();

  try {
    const date = new Date(dateValue);
    // Check if date is valid
    if (isNaN(date.getTime())) {
      return new Date();
    }
    return date;
  } catch (error) {
    console.error("Invalid date value:", dateValue);
    return new Date();
  }
};

// Helper function to determine event status based on dates
const getEventStatus = (event: any): Status => {
  const now = new Date();

  // Safely create date objects
  const startDate = safeDate(event.startDate || event.date);
  const endDate = safeDate(event.endDate || event.date);

  if (event.cancelled) {
    return eventStatusMap.CANCELLED;
  } else if (now > endDate) {
    return eventStatusMap.COMPLETED;
  } else if (now >= startDate && now <= endDate) {
    return eventStatusMap.ACTIVE;
  } else {
    return eventStatusMap.UPCOMING;
  }
};

// Convert tRPC events to calendar features
const convertEventsToFeatures = (events: any[]): Feature[] => {
  if (!Array.isArray(events)) return [];

  return events
    .map((event) => {
      if (!event) return null;

      try {
        const status = getEventStatus(event);
        const startDate = safeDate(event.startDate || event.date);
        const endDate = safeDate(event.endDate || event.date);

        return {
          id: event.id || String(Math.random()),
          name: event.name || "Arrangement",
          startAt: startDate,
          endAt: endDate,
          status,
        };
      } catch (error) {
        console.error("Error converting event to feature:", error);
        return null;
      }
    })
    .filter(Boolean) as Feature[];
};

// Props interface for the CalendarClient component
interface CalendarClientProps {
  events: any[];
  companies: any[];
  isAdmin: boolean;
}

export default function CalendarClient({
  events,
  companies,
  isAdmin,
}: CalendarClientProps) {
  const router = useRouter();
  const [features, setFeatures] = useState<Feature[]>([]);
  const [selectedStatuses, setSelectedStatuses] = useState<string[]>([]);

  // Convert events to features when the component mounts
  useEffect(() => {
    try {
      const convertedFeatures = convertEventsToFeatures(events);
      setFeatures(convertedFeatures);
    } catch (error) {
      console.error("Error setting features:", error);
      setFeatures([]);
    }
  }, [events]);

  // Filter features based on selected statuses
  const filteredFeatures =
    selectedStatuses.length > 0
      ? features.filter((feature) =>
          selectedStatuses.includes(feature.status.id)
        )
      : features;

  // Navigate to event details when clicked
  const handleEventClick = (eventId: string) => {
    router.push(`/arrangementer/${eventId}`);
  };

  const formatDate = (date: Date) => {
    try {
      return format(date, "PPP", { locale: nb });
    } catch (error) {
      console.error("Error formatting date:", error);
      return "Ugyldig dato";
    }
  };

  return (
    <div className="bg-card rounded-lg border shadow-sm">
      <div className="flex justify-between items-center p-4">
        <div></div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm" className="h-8 gap-1">
              <Filter className="h-4 w-4" />
              Filter
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            {Object.values(eventStatusMap).map((status) => (
              <DropdownMenuCheckboxItem
                key={status.id}
                checked={selectedStatuses.includes(status.id)}
                onCheckedChange={(checked) => {
                  setSelectedStatuses(
                    checked
                      ? [...selectedStatuses, status.id]
                      : selectedStatuses.filter((id) => id !== status.id)
                  );
                }}
              >
                <div className="flex items-center gap-2">
                  <div
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: status.color }}
                  />
                  <span>{status.name}</span>
                </div>
              </DropdownMenuCheckboxItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 p-4">
        {/* Calendar Section - Takes 3/4 of the width on large screens */}
        <div className="lg:col-span-3">
          <CalendarProvider locale="nb-NO" startDay={1}>
            <div className="flex flex-col h-full max-h-[70vh]">
              <CalendarDate>
                <div className="flex justify-between items-center mb-2">
                  <CalendarDatePicker>
                    <div className="flex gap-2">
                      <CalendarMonthPicker />
                      <CalendarYearPicker start={2020} end={2030} />
                    </div>
                  </CalendarDatePicker>
                  <CalendarDatePagination />
                </div>
              </CalendarDate>

              <div className="border rounded-md overflow-hidden flex-1">
                <CalendarHeader className="py-1" />
                <div className="overflow-y-auto max-h-[calc(70vh-100px)]">
                  <CalendarBody features={filteredFeatures}>
                    {({ feature }) => (
                      <CalendarItem
                        key={feature.id}
                        feature={feature}
                        className="text-xs py-0.5"
                      />
                    )}
                  </CalendarBody>
                </div>
              </div>
            </div>
          </CalendarProvider>
        </div>

        {/* Upcoming Events Section - Takes 1/4 of the width on large screens */}
        <div className="lg:col-span-1">
          <div className="h-full border rounded-md p-3 shadow-sm max-h-[70vh] overflow-y-auto">
            <h2 className="text-lg font-semibold mb-2 sticky top-0 bg-card pt-1 pb-2 z-10">
              Kommende arrangementer
            </h2>
            {filteredFeatures.length === 0 ? (
              <div className="text-center p-2 text-muted-foreground text-sm">
                Ingen arrangementer funnet
              </div>
            ) : (
              <div className="space-y-2">
                {filteredFeatures
                  .sort((a, b) => a.startAt.getTime() - b.startAt.getTime())
                  .slice(0, 5)
                  .map((feature) => (
                    <div
                      key={feature.id}
                      className="flex items-start p-2 border rounded-md hover:bg-accent/50 transition-colors cursor-pointer text-sm"
                      onClick={() => handleEventClick(feature.id)}
                    >
                      <div
                        className="w-2 h-2 rounded-full mt-1 mr-2 flex-shrink-0"
                        style={{ backgroundColor: feature.status.color }}
                      />
                      <div className="flex-1 min-w-0">
                        <h3 className="font-medium truncate">{feature.name}</h3>
                        <p className="text-xs text-muted-foreground">
                          {formatDate(feature.startAt)}
                        </p>
                        <span
                          className="inline-block px-1.5 py-0.5 text-xs rounded-full mt-1"
                          style={{
                            backgroundColor: `${feature.status.color}20`,
                            color: feature.status.color,
                          }}
                        >
                          {feature.status.name}
                        </span>
                      </div>
                      <span className="text-xs text-primary ml-1">
                        Se detaljer
                      </span>
                    </div>
                  ))}
              </div>
            )}

            <div className="mt-3 text-center sticky bottom-0 bg-card pt-2">
              <Button
                className="px-3 py-1 text-sm h-8"
                onClick={() => router.push("/arrangementer")}
              >
                Se alle arrangementer
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
