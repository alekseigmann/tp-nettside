"use client";

import { format } from "date-fns";
import { CalendarCheck, MapPin, Building, User, Check } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { type EventFormValues } from "@/schemas";

interface EventSummaryStepProps {
  eventData: EventFormValues;
  createdPools: any[];
}

export function EventSummaryStep({
  eventData,
  createdPools,
}: EventSummaryStepProps) {
  return (
    <div className="space-y-6">
      <div className="mb-6">
        <h2 className="text-2xl font-semibold text-gray-900">Oppsummering</h2>
        <p className="text-sm text-gray-500 mt-1">
          Bekreft detaljene for arrangementet før du fullfører
        </p>
      </div>

      <div className="bg-green-50 border border-green-200 rounded-md p-4 mb-6">
        <h3 className="text-green-800 font-medium flex items-center gap-2 mb-2">
          <Check className="h-5 w-5" />
          Arrangementet er klart!
        </h3>
        <p className="text-green-700 text-sm">
          Arrangementet er opprettet og {createdPools.length} påmeldingspool
          {createdPools.length !== 1 ? "er" : ""} er lagt til. Klikk på
          "Fullfør" for å gå til arrangementsoversikten.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{eventData.title}</CardTitle>
          {eventData.active && (
            <Badge className="bg-green-500 text-white">Aktivt</Badge>
          )}
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex items-center gap-2">
              <CalendarCheck className="h-5 w-5 text-gray-500" />
              <div>
                <p className="text-sm font-medium">Tidspunkt</p>
                <p className="text-sm text-gray-500">
                  {eventData.start_time &&
                    format(eventData.start_time, "PPP HH:mm")}
                  {eventData.end_time &&
                    ` - ${format(eventData.end_time, "HH:mm")}`}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <MapPin className="h-5 w-5 text-gray-500" />
              <div>
                <p className="text-sm font-medium">Sted</p>
                <p className="text-sm text-gray-500">{eventData.location}</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Building className="h-5 w-5 text-gray-500" />
              <div>
                <p className="text-sm font-medium">Bedrift</p>
                <p className="text-sm text-gray-500">
                  {/* This would need to be looked up from the companies array */}
                  Bedrift #{eventData.company}
                </p>
              </div>
            </div>

            {eventData.responsible && (
              <div className="flex items-center gap-2">
                <User className="h-5 w-5 text-gray-500" />
                <div>
                  <p className="text-sm font-medium">Ansvarlig</p>
                  <p className="text-sm text-gray-500">
                    {/* This would need to be looked up from the responsibles array */}
                    {eventData.responsible}
                  </p>
                </div>
              </div>
            )}
          </div>

          <Separator />

          <div>
            <h4 className="text-sm font-medium mb-2">Påmeldingspooler</h4>
            {createdPools.length > 0 ? (
              <div className="space-y-2">
                {createdPools.map((pool, index) => (
                  <div
                    key={index}
                    className="flex justify-between items-center p-2 bg-gray-50 rounded-md"
                  >
                    <span className="text-sm font-medium">{pool.name}</span>
                    {pool.capacity && (
                      <Badge variant="outline" className="bg-white">
                        {pool.capacity} plasser
                      </Badge>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-gray-500">
                Ingen påmeldingspooler er opprettet.
              </p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
