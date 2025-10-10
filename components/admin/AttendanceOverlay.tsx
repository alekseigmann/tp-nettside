"use client";

import { useState, useEffect, useRef } from "react";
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
  const [feedback, setFeedback] = useState<
    "success" | "error" | "loading" | null
  >(null);
  const [message, setMessage] = useState<string | null>(null);
  const [showPenaltyDialog, setShowPenaltyDialog] = useState(false);
  const [showDropdown, setShowDropdown] = useState(true);
  const inputRef = useRef<HTMLInputElement>(null);

  const utils = trpc.useUtils();

  const mutation = trpc.registrations.markPresenceByEmail.useMutation({
    onMutate: () => {
      setFeedback("loading"); // Vis spinner før backend svarer
      setMessage(null);
    },
    onSuccess: () => {
      utils.registrations.getByEvent.invalidate(eventId);
      setFeedback("success");
      // Reset tilbake til blå etter 1.5s
      setTimeout(() => setFeedback(null), 1500);
    },
    onError: (err) => {
      setFeedback("error");
      setMessage(err.message || "Noe gikk galt");
      // Reset tilbake til blå etter 1.5s
      setTimeout(() => setFeedback(null), 1500);
    },
  });

  const { data: registrations } =
    trpc.registrations.getByEvent.useQuery(eventId);

  const bulkPenaltyMutation = trpc.penalties.bulkAddPenalties.useMutation({
    onSuccess: () => {
      utils.registrations.getByEvent.invalidate(eventId);
    },
  });

  // 🔎 Student search (autocomplete)
  const studentSearch = trpc.students.searchByEmail.useQuery(
    { query: search },
    { enabled: search.length > 1 }
  );

  const handleRegister = async () => {
    if (!search) return;
    setShowDropdown(false); // Hide dropdown when registering
    try {
      await mutation.mutateAsync({
        eventId,
        email: search,
      });
      setSearch("");
    } catch {
      // feil håndteres i onError
    }
  };

  useEffect(() => {
    // Skjul scroll + footer
    document.body.style.overflow = "hidden";
    const footer = document.querySelector("footer") as HTMLElement | null;
    if (footer) footer.style.display = "none";

    return () => {
      document.body.style.overflow = "auto";
      if (footer) footer.style.display = "";
    };
  }, []);

  const noShow =
    registrations?.filter((r: any) => r.presence !== "present") || [];

  return (
    <div
      className={`fixed inset-0 flex flex-col w-full h-screen text-white transition-colors duration-500 ${
        feedback === "success"
          ? "bg-green-600"
          : feedback === "error"
            ? "bg-red-600"
            : feedback === "loading"
              ? "bg-tpBlue"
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
        <div className="flex flex-col w-full max-w-xl gap-3 mb-6 relative">
          <div className="flex gap-3">
            <Input
              ref={inputRef}
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setShowDropdown(true); // Show dropdown when typing
              }}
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

          {/* Autocomplete-liste */}
          {studentSearch.data &&
            studentSearch.data.length > 0 &&
            showDropdown && (
              <ul className="absolute top-full mt-2 left-0 right-0 bg-white text-black rounded-md shadow-lg z-10 max-h-48 overflow-y-auto">
                {studentSearch.data.map((student) => (
                  <li
                    key={student.id}
                    className="px-4 py-2 hover:bg-gray-100 cursor-pointer"
                    onClick={() => {
                      setSearch(student.email);
                      setShowDropdown(false); // Hide dropdown when selecting an option
                      inputRef.current?.focus(); // behold fokus i feltet
                    }}
                  >
                    {student.email}
                  </li>
                ))}
              </ul>
            )}
        </div>

        {message && (
          <p
            className={`mt-2 text-lg ${
              feedback === "success"
                ? "text-green-200"
                : feedback === "error"
                  ? "text-red-200"
                  : "text-yellow-200"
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
                  {registrations.length - noShow.length}/{registrations.length}{" "}
                  påmeldte har møtt opp. {noShow.length} vil få prikk.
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
