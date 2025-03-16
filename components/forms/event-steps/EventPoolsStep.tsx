"use client";

import { useState } from "react";
import { PoolForm } from "../PoolForm";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { CalendarCheck, Plus, Info } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";

interface EventPoolsStepProps {
  eventId: number | null;
  groups: { id: number; name: string }[];
  studyPrograms: { id: number; name: string }[];
  onPoolCreated: (pool: any) => void;
  createdPools: any[];
}

export function EventPoolsStep({
  eventId,
  groups,
  studyPrograms,
  onPoolCreated,
  createdPools,
}: EventPoolsStepProps) {
  const [isAddingPool, setIsAddingPool] = useState(false);

  const handlePoolCreationSuccess = (pool: any) => {
    onPoolCreated(pool);
    setIsAddingPool(false);
  };

  if (!eventId) {
    return (
      <div className="flex items-center justify-center h-64">
        <Alert className="bg-amber-50 border-amber-200 max-w-md">
          <Info className="h-5 w-5 text-amber-600" />
          <AlertTitle className="text-amber-800">
            Venter på opprettelse av arrangement
          </AlertTitle>
          <AlertDescription className="text-amber-700">
            Arrangementet må opprettes før du kan legge til påmeldingspooler.
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="mb-6">
        <h2 className="text-2xl font-semibold text-gray-900">
          Påmeldingspooler
        </h2>
        <p className="text-sm text-gray-500 mt-1">
          Opprett påmeldingspooler for å kontrollere hvem som kan melde seg på
          arrangementet
        </p>
      </div>

      <div className="bg-amber-50 border border-amber-200 rounded-md p-4 mb-6">
        <h3 className="text-amber-800 font-medium flex items-center gap-2 mb-2">
          <CalendarCheck className="h-5 w-5" />
          Arrangementet er opprettet!
        </h3>
        <p className="text-amber-700 text-sm">
          Nå kan du opprette påmeldingspooler for å kontrollere hvem som kan
          melde seg på. Du kan opprette flere pooler med ulike tilgangsnivåer.
        </p>
        <p className="text-amber-700 text-sm mt-2">
          <strong>Eksempler på pooler:</strong>
        </p>
        <ul className="text-amber-700 text-sm list-disc list-inside mt-1">
          <li>En pool for førsteårsstudenter med 20 plasser</li>
          <li>En pool for andreårsstudenter med 15 plasser</li>
          <li>En VIP-pool for styremedlemmer som åpner tidligere</li>
          <li>En åpen pool for alle studenter</li>
        </ul>
      </div>

      {createdPools.length > 0 && (
        <div className="mb-6">
          <h3 className="text-lg font-medium mb-3">Opprettede pooler</h3>
          <ScrollArea className="h-[200px] rounded-md border p-4">
            <div className="space-y-4">
              {createdPools.map((pool, index) => (
                <Card key={index} className="bg-gray-50">
                  <CardHeader className="py-3">
                    <div className="flex justify-between items-center">
                      <CardTitle className="text-base">{pool.name}</CardTitle>
                      {pool.capacity && (
                        <Badge variant="outline" className="bg-white">
                          {pool.capacity} plasser
                        </Badge>
                      )}
                    </div>
                    {pool.permission_group && (
                      <CardDescription>
                        Gruppe:{" "}
                        {groups.find((g) => g.id === pool.permission_group)
                          ?.name || "Ukjent gruppe"}
                      </CardDescription>
                    )}
                  </CardHeader>
                </Card>
              ))}
            </div>
          </ScrollArea>
        </div>
      )}

      {isAddingPool ? (
        <Card>
          <CardHeader>
            <CardTitle>Opprett ny pool</CardTitle>
            <CardDescription>
              Opprett en påmeldingspool for dette arrangementet
            </CardDescription>
          </CardHeader>
          <CardContent>
            <PoolForm
              eventId={eventId}
              onSuccess={(pool) => handlePoolCreationSuccess(pool)}
              groups={groups}
              studyPrograms={studyPrograms}
            />
          </CardContent>
        </Card>
      ) : (
        <Button
          onClick={() => setIsAddingPool(true)}
          className="w-full flex items-center justify-center gap-2 py-6"
        >
          <Plus className="h-5 w-5" />
          Legg til ny påmeldingspool
        </Button>
      )}

      {createdPools.length === 0 && !isAddingPool && (
        <Alert className="bg-blue-50 border-blue-200 mt-6">
          <Info className="h-4 w-4 text-blue-500" />
          <AlertTitle className="text-blue-700">Tips</AlertTitle>
          <AlertDescription className="text-blue-600">
            Du må opprette minst én pool for at studenter skal kunne melde seg
            på arrangementet.
          </AlertDescription>
        </Alert>
      )}
    </div>
  );
}
