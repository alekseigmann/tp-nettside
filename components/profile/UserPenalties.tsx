"use client";

import { useState } from "react";
import { format } from "date-fns";
import { nb } from "date-fns/locale";
import { AlertTriangle, Info } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { ScrollArea } from "@/components/ui/scroll-area";

interface Penalty {
  reason: string | null;
  source_event: number;
  user: string;
  weight: number | null;
  Event?: {
    id: number;
    title: string | null;
    start_time: string | null;
  };
}

interface UserPenaltiesProps {
  penalties: Penalty[];
}

export function UserPenalties({ penalties }: UserPenaltiesProps) {
  // Calculate total penalties
  const totalPenalties = penalties.reduce(
    (sum, penalty) => sum + (penalty.weight || 1),
    0
  );

  // Check if user is suspended (10 or more penalties)
  const isSuspended = totalPenalties >= 10;

  return (
    <div className="space-y-4">
      {/* Status Card */}
      <Card className={isSuspended ? "border-red-300 bg-red-50" : ""}>
        <CardHeader className="pb-2">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-2">
              {isSuspended ? (
                <AlertTriangle className="h-5 w-5 text-red-500" />
              ) : (
                <Info className="h-5 w-5 text-blue-500" />
              )}
              <CardTitle>Status</CardTitle>
            </div>
            <div className="text-lg font-bold">
              {totalPenalties} / 10 prikker
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="mb-2">
            <div className="w-full bg-gray-200 rounded-full h-2.5">
              <div
                className={`h-2.5 rounded-full ${
                  isSuspended ? "bg-red-500" : "bg-blue-500"
                }`}
                style={{ width: `${Math.min(totalPenalties * 10, 100)}%` }}
              ></div>
            </div>
          </div>
          <p className="text-sm mt-2">
            {isSuspended ? (
              <span className="text-red-600 font-medium">
                Du er utestengt fra arrangementer i fire måneder
              </span>
            ) : (
              <span>
                {totalPenalties > 0
                  ? `${10 - totalPenalties} prikker igjen før utestengelse`
                  : "Ingen prikker registrert"}
              </span>
            )}
          </p>
        </CardContent>
      </Card>

      {/* Penalties Table */}
      <Card>
        <CardHeader>
          <CardTitle>Prikkoversikt</CardTitle>
          <CardDescription>Historikk over registrerte prikker</CardDescription>
        </CardHeader>
        <CardContent>
          {penalties.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              Ingen prikker registrert
            </div>
          ) : (
            <ScrollArea className="h-[300px]">
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Arrangement</TableHead>
                      <TableHead>Dato</TableHead>
                      <TableHead>Årsak</TableHead>
                      <TableHead className="text-center">Vekt</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {penalties.map((penalty) => (
                      <TableRow key={`${penalty.user}-${penalty.source_event}`}>
                        <TableCell className="font-medium">
                          {penalty.Event?.title || "Ukjent arrangement"}
                        </TableCell>
                        <TableCell>
                          {penalty.Event?.start_time
                            ? format(
                                new Date(penalty.Event.start_time),
                                "d. MMMM yyyy",
                                { locale: nb }
                              )
                            : "Ukjent dato"}
                        </TableCell>
                        <TableCell>
                          {penalty.reason || "Ikke oppgitt"}
                        </TableCell>
                        <TableCell className="text-center">
                          <Badge variant="outline">{penalty.weight || 1}</Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </ScrollArea>
          )}
        </CardContent>
      </Card>

      {/* Rules Section */}
      <Accordion type="single" collapsible className="w-full">
        <AccordionItem value="rules">
          <AccordionTrigger>Retningslinjer for prikker</AccordionTrigger>
          <AccordionContent>
            <div className="space-y-4 pt-2">
              <div>
                <h3 className="font-medium mb-2">Du får prikk dersom:</h3>
                <ul className="list-disc pl-6 space-y-1">
                  <li>
                    Du melder deg av arrangementet senere enn klokken 00.00
                    samme dag som arrangementet og ingen fra venteliste fyller
                    din plass.
                  </li>
                  <li>Du ikke møter opp på arrangementet</li>
                </ul>
              </div>
              <div>
                <h3 className="font-medium mb-2">Konsekvenser:</h3>
                <p>
                  Dersom du får 10 prikker medfører dette utestengelse fra våre
                  arrangementer i fire måneder.
                </p>
              </div>
              <div>
                <h3 className="font-medium mb-2">Unntak:</h3>
                <p>
                  Blir du syk på arrangementsdagen eller av annen gyldig grunn
                  ikke kan møte opp, send mail til arrangementsansvarlig, du vil
                  da ikke få prikk.
                </p>
              </div>
            </div>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  );
}
