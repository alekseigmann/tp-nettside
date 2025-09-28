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
import { Filter } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuCheckboxItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";

// ------------------------------
// STATUS-KONFIG
// ------------------------------
const eventStatusMap: Record<string, Status> = {
  ACTIVE: { id: "ACTIVE", name: "Pågående", color: "#2196F3" },
  UPCOMING: { id: "UPCOMING", name: "Kommende", color: "#FFC107" },
  COMPLETED: { id: "COMPLETED", name: "Gjennomført", color: "#4CAF50" },
  CANCELLED: { id: "CANCELLED", name: "Avlyst", color: "#F44336" },
};

// ------------------------------
// HJELPERE FOR DATOER
// ------------------------------
/** Returnerer en gyldig Date eller null (ALDRI fallback til dagens dato). */
const toDate = (value: unknown): Date | null => {
  if (!value) return null;
  const d = new Date(String(value));
  return isNaN(d.getTime()) ? null : d;
};

/** Prøver flere feltnavn som kan eksistere i ulike event-kilder. */
const getStartDate = (event: any): Date | null =>
  toDate(event?.start_time) ||
  toDate(event?.startDate) ||
  toDate(event?.date) ||
  null;

const getEndDate = (event: any, startFallback?: Date | null): Date | null =>
  toDate(event?.end_time) || toDate(event?.endDate) || startFallback || null;

/** Finn tittel på tvers av mulige feltnavn. */
const getTitle = (event: any): string =>
  (event?.title ?? event?.name ?? event?.headline ?? "Arrangement").toString();

// ------------------------------
// STATUS-UTLEDNING
// ------------------------------
const deriveStatus = (event: any): Status => {
  if (event?.cancelled) return eventStatusMap.CANCELLED;

  const now = new Date();
  const startAt = getStartDate(event);
  const endAt = getEndDate(event, startAt);

  if (!startAt) return eventStatusMap.UPCOMING; // Ugyldig/ukjent start -> kall det kommende
  if (endAt && now > endAt) return eventStatusMap.COMPLETED;
  if (now >= startAt && (!endAt || now <= endAt)) return eventStatusMap.ACTIVE;
  return eventStatusMap.UPCOMING;
};

// ------------------------------
// MAPPING: events -> features
// ------------------------------
const toFeatures = (events: any[]): Feature[] => {
  if (!Array.isArray(events)) return [];

  return events
    .map((event) => {
      if (!event) return null;
      const startAt = getStartDate(event);
      if (!startAt) return null; // dropp eventer uten gyldig startdato
      const endAt = getEndDate(event, startAt) ?? startAt;

      return {
        id: String(event.id ?? event.slug ?? Math.random()),
        name: getTitle(event),
        startAt,
        endAt,
        status: deriveStatus(event),
      } as Feature;
    })
    .filter(Boolean) as Feature[];
};

// ------------------------------
// PROPS
// ------------------------------
interface CalendarClientProps {
  events: any[];
  companies?: any[];
  isAdmin?: boolean;
}

// ------------------------------
// KOMPONENT
// ------------------------------
export default function CalendarClientFixed({ events }: CalendarClientProps) {
  const router = useRouter();
  const [features, setFeatures] = useState<Feature[]>([]);
  const [selectedStatuses, setSelectedStatuses] = useState<string[]>([]);

  useEffect(() => {
    setFeatures(toFeatures(events));
  }, [events]);

  const filtered = selectedStatuses.length
    ? features.filter((f) => selectedStatuses.includes(f.status.id))
    : features;

  const handleEventClick = (id: string) => {
    router.push(`/arrangementer/${id}`);
  };

  const fmt = (d: Date) => {
    try {
      return format(d, "PPP", { locale: nb });
    } catch {
      return "Ugyldig dato";
    }
  };

  return (
    <div className="bg-card rounded-lg border shadow-sm">
      <div className="flex justify-between items-center p-4">
        <div />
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
                  setSelectedStatuses((prev) =>
                    checked
                      ? [...prev, status.id]
                      : prev.filter((id) => id !== status.id)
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
        {/* Kalender (3/4) */}
        <div className="lg:col-span-3">
          <CalendarProvider locale="nb-NO" startDay={1}>
            <div className="flex flex-col h-full max-h-[70vh]">
              <CalendarDate>
                <div className="flex justify-between items-center mb-2">
                  <CalendarDatePicker>
                    <div className="flex gap-2">
                      <CalendarMonthPicker />
                      <CalendarYearPicker start={2020} end={2035} />
                    </div>
                  </CalendarDatePicker>
                  <CalendarDatePagination />
                </div>
              </CalendarDate>

              <div className="border rounded-md overflow-hidden flex-1">
                <CalendarHeader className="py-1" />
                <div className="overflow-y-auto max-h-[calc(70vh-100px)]">
                  <CalendarBody features={filtered}>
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

        {/* Kommende arrangementer (1/4) */}
        <div className="lg:col-span-1">
          <div className="h-full border rounded-md p-3 shadow-sm max-h-[70vh] overflow-y-auto">
            <h2 className="text-lg font-semibold mb-2 sticky top-0 bg-card pt-1 pb-2 z-10">
              Kommende arrangementer
            </h2>

            {filtered.length === 0 ? (
              <div className="text-center p-2 text-muted-foreground text-sm">
                Ingen arrangementer funnet
              </div>
            ) : (
              <div className="space-y-2">
                {filtered
                  .slice()
                  .sort((a, b) => a.startAt.getTime() - b.startAt.getTime())
                  .slice(0, 5)
                  .map((f) => (
                    <div
                      key={f.id}
                      className="flex items-start p-2 border rounded-md hover:bg-accent/50 transition-colors cursor-pointer text-sm"
                      onClick={() => handleEventClick(f.id)}
                    >
                      <div
                        className="w-2 h-2 rounded-full mt-1 mr-2 flex-shrink-0"
                        style={{ backgroundColor: f.status.color }}
                      />
                      <div className="flex-1 min-w-0">
                        <h3 className="font-medium truncate">{f.name}</h3>
                        <p className="text-xs text-muted-foreground">
                          {fmt(f.startAt)}
                        </p>
                        <span
                          className="inline-block px-1.5 py-0.5 text-xs rounded-full mt-1"
                          style={{
                            backgroundColor: `${f.status.color}20`,
                            color: f.status.color,
                          }}
                        >
                          {f.status.name}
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
