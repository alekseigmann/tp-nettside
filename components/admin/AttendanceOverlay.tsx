"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { trpc } from "@/server/api/trpc/client";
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


interface AttendanceOverlayProps {
  onClose: () => void;
  eventId: number;
  eventTitle: string;
  companyName?: string;
}

export function AttendanceOverlay({
  onClose,
  eventId,
  eventTitle,
  companyName,
}: AttendanceOverlayProps) {
  const [search, setSearch] = useState("");
  const [feedback, setFeedback] = useState<"success" | "error" | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [showPenaltyDialog, setShowPenaltyDialog] = useState(false);

  const mutation = trpc.registrations.markPresenceByEmail.useMutation();
  const { data: registrations } = trpc.registrations.getByEvent.useQuery(eventId);

  // 👇 Ny mutasjon for bulk prikker
  const bulkPenaltyMutation = trpc.penalties.bulkAddPenalties.useMutation();

  const handleRegister = async () => {
    try {
      const result = await mutation.mutateAsync({
        eventId,
        email: search,
      });

      if (result) {
        setFeedback("success");
        setMessage(`Du ble nå registrert for ${eventTitle}`);
        setSearch("");
      }
    } catch (err: any) {
      setFeedback("error");

      if (err.message?.includes("Allerede registrert")) {
        setMessage(`Du er allerede registrert for ${eventTitle}`);
      } else if (err.message?.includes("ikke påmeldt")) {
        setMessage(`Denne mailen er ikke registrert for ${eventTitle}`);
      } else if (err.message?.includes("Ingen student")) {
        setMessage("Ingen student funnet med denne e-posten");
      } else {
        setMessage("Noe gikk galt, prøv igjen.");
      }

      setSearch("");
    }

    setTimeout(() => setFeedback(null), 1500);
  };

  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "auto";
    };
  }, []);

  // filtrer de som ikke møtte opp
  const noShow =
    registrations?.filter((r: any) => r.presence !== "present") || [];

  return (
    <div
      className={`fixed inset-0 flex flex-col w-full h-screen text-white transition-colors duration-500 ${
        feedback === "success"
          ? "bg-green-600"
          : feedback === "error"
          ? "bg-red-600"
          : "bg-tpBlue"
      }`}
    >
      <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
        <h2 className="mb-4 text-3xl font-bold tracking-tight">
          Oppmøteregistrering
        </h2>
        <p className="mb-10 text-lg text-gray-200">{eventTitle}</p>
        {companyName && (
          <p className="mb-10 text-md italic text-gray-300">
            Bedrift: {companyName}
          </p>
        )}

        <h3 className="mb-8 text-center text-lg font-medium">
          Skann kort eller skriv inn mail
        </h3>
        <div className="flex w-full max-w-xl gap-3 mb-6">
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                handleRegister();
              }
            }}
            placeholder="Kort-ID / mail"
            className="flex-1 h-14 text-lg bg-white text-gray-900 placeholder:text-gray-400"
          />
          <Button
            onClick={handleRegister}
            size="lg"
            className="h-14 px-8 bg-white text-tpBlue hover:bg-white/20"
          >
            Registrer
          </Button>
        </div>

        {message && (
          <p
            className={`mt-2 text-lg ${
              feedback === "success" ? "text-green-200" : "text-red-200"
            }`}
          >
            {message}
          </p>
        )}
      </div>

      <div className="flex justify-between items-center border-t border-white/20 bg-tpBlue/95 p-4 mb-6">
        <Button
          variant="secondary"
          onClick={onClose}
          className="bg-white text-tpBlue hover:bg-white/20 px-6"
        >
          Tilbake
        </Button>
        <Button
          variant="secondary"
          className="bg-white text-tpBlue hover:bg-white/20 px-6"
          onClick={() => setShowPenaltyDialog(true)}
        >
          Registrer prikker
        </Button>
      </div>

      {/* Popup dialog */}
      <AlertDialog open={showPenaltyDialog} onOpenChange={setShowPenaltyDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Det vil bli registrert prikker</AlertDialogTitle>
            <AlertDialogDescription>
              {registrations && (
                <>
                  {registrations.length - noShow.length}/
                  {registrations.length} påmeldte har møtt opp.{" "}
                  {noShow.length} vil få prikk.
                  <div className="mt-4">
                    <p className="font-semibold">Ikke møtt opp:</p>
                    <ul className="list-disc pl-5">
                      {noShow.map((r: any) => (
                        <li key={r.id}>
                          {r.Student?.firstname} {r.Student?.surname}
                        </li>
                      ))}
                    </ul>
                  </div>
                </>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Lukk</AlertDialogCancel>
            <AlertDialogAction
              className="bg-red-600 hover:bg-red-700"
              onClick={async () => {
                const users = noShow.map((r: any) => r.Student?.id);
                if (users.length > 0) {
                  await bulkPenaltyMutation.mutateAsync({
                    users,
                    source_event: eventId,
                    reason: "Ikke møtt opp",
                    weight: 1,
                  });
                }
                setShowPenaltyDialog(false);
              }}
            >
              Send prikker
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
