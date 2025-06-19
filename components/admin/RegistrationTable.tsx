"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { trpc } from "@/server/api/trpc/client";
import type { Database } from "@/lib/database.types";
import { CheckCircle2, XCircle, UserCheck } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { PromoteWaitlistDialog } from "./PromoteWaitlistDialog";

type Registration = Database["public"]["Tables"]["Registration"]["Row"];
interface RegistrationWithRelations extends Registration {
  Student: {
    id: string;
    firstname: string | null;
    surname: string | null;
  } | null;
  Pool: {
    id: string;
    name: string | null;
    Group: {
      id: number;
      name: string;
    } | null;
  } | null;
}

interface RegistrationTableProps {
  eventId: number;
}

export function RegistrationTable({ eventId }: RegistrationTableProps) {
  const [promoteDialogOpen, setPromoteDialogOpen] = useState(false);
  const [selectedRegistrationId, setSelectedRegistrationId] = useState<
    number | null
  >(null);

  const { data: registrations, isLoading } =
    trpc.registrations.getByEvent.useQuery(eventId);

  const utils = trpc.useUtils();

  const updatePresence = trpc.registrations.updatePresence.useMutation({
    onSuccess: () => {
      toast.success("Oppmøte oppdatert");
      utils.registrations.getByEvent.invalidate(eventId);
    },
    onError: (error) => {
      toast.error(`Feil ved oppdatering av oppmøte: ${error.message}`);
    },
  });

  const handlePresenceToggle = (
    registrationId: number,
    currentPresence: string | null
  ) => {
    if (!registrationId) return;

    const newPresence = currentPresence === "present" ? "absent" : "present";

    updatePresence.mutate({
      id: registrationId,
      presence: newPresence as "present" | "absent",
    });
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-40">
        <LoadingSpinner />
      </div>
    );
  }

  if (!registrations || registrations.length === 0) {
    return <p>Ingen påmeldinger enda.</p>;
  }

  const registeredParticipants = registrations.filter(
    (r) => r.status === "registered"
  );
  const waitlistParticipants = registrations.filter(
    (r) => r.status === "waitlist"
  );

  return (
    <div className="w-full">
      <Tabs defaultValue="registered">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="registered">
            Påmeldte ({registeredParticipants.length})
          </TabsTrigger>
          <TabsTrigger value="waitlist">
            Venteliste ({waitlistParticipants.length})
          </TabsTrigger>
        </TabsList>
        <TabsContent value="registered">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Navn</TableHead>
                <TableHead>Pool</TableHead>
                <TableHead>Påmeldt</TableHead>
                <TableHead>Oppmøte</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {registeredParticipants.map((registration) => (
                <TableRow key={registration.id}>
                  <TableCell className="font-medium">
                    {(registration.Student as any)?.firstname}{" "}
                    {(registration.Student as any)?.surname}
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary">
                      {(registration.Pool as any)?.Group?.name ||
                        (registration.Pool as any)?.name ||
                        "Alle"}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {registration.registration_date
                      ? new Date(
                          registration.registration_date
                        ).toLocaleDateString("nb-NO", {
                          day: "2-digit",
                          month: "2-digit",
                          year: "2-digit",
                          hour: "2-digit",
                          minute: "2-digit",
                        })
                      : "-"}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Checkbox
                        id={`presence-${registration.id}`}
                        checked={registration.presence === "present"}
                        onCheckedChange={() =>
                          handlePresenceToggle(
                            registration.id,
                            registration.presence
                          )
                        }
                      />
                      <label
                        htmlFor={`presence-${registration.id}`}
                        className="flex items-center gap-2 text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
                      >
                        {registration.presence === "present" ? (
                          <>
                            <span className="text-green-600">Møtt</span>
                            <UserCheck className="h-4 w-4 text-green-600" />
                          </>
                        ) : (
                          <>
                            <span className="text-gray-500">Ikke møtt</span>
                            <UserCheck className="h-4 w-4 text-gray-500" />
                          </>
                        )}
                      </label>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TabsContent>
        <TabsContent value="waitlist">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Navn</TableHead>
                <TableHead>Pool</TableHead>
                <TableHead>Påmeldt</TableHead>
                <TableHead>Oppmøte</TableHead>
                <TableHead>Handling</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {waitlistParticipants.map((registration) => (
                <TableRow key={registration.id}>
                  <TableCell className="font-medium">
                    {(registration.Student as any)?.firstname}{" "}
                    {(registration.Student as any)?.surname}
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary">
                      {(registration.Pool as any)?.Group?.name ||
                        (registration.Pool as any)?.name ||
                        "Alle"}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {registration.registration_date
                      ? new Date(
                          registration.registration_date
                        ).toLocaleDateString("nb-NO", {
                          day: "2-digit",
                          month: "2-digit",
                          year: "2-digit",
                          hour: "2-digit",
                          minute: "2-digit",
                        })
                      : "-"}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Checkbox
                        id={`waitlist-presence-${registration.id}`}
                        checked={registration.presence === "present"}
                        onCheckedChange={() =>
                          handlePresenceToggle(
                            registration.id,
                            registration.presence
                          )
                        }
                      />
                      <label
                        htmlFor={`waitlist-presence-${registration.id}`}
                        className="flex items-center gap-2 text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
                      >
                        {registration.presence === "present" ? (
                          <>
                            <span className="text-green-600">Møtt</span>
                            <UserCheck className="h-4 w-4 text-green-600" />
                          </>
                        ) : (
                          <>
                            <span className="text-gray-500">Ikke møtt</span>
                            <UserCheck className="h-4 w-4 text-gray-500" />
                          </>
                        )}
                      </label>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setSelectedRegistrationId(registration.id);
                        setPromoteDialogOpen(true);
                      }}
                    >
                      Flytt til pool
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TabsContent>
      </Tabs>

      {selectedRegistrationId && (
        <PromoteWaitlistDialog
          open={promoteDialogOpen}
          onOpenChange={setPromoteDialogOpen}
          registrationId={selectedRegistrationId}
          eventId={eventId}
          onSuccess={() => {
            utils.registrations.getByEvent.invalidate(eventId);
            setPromoteDialogOpen(false);
          }}
        />
      )}
    </div>
  );
}
