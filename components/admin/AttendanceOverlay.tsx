"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface AttendanceOverlayProps {
  onClose: () => void;
  eventTitle: string;
  companyName?: string;
}

export function AttendanceOverlay({
  onClose,
  eventTitle,
  companyName,
}: AttendanceOverlayProps) {
  const [search, setSearch] = useState("");
  const [feedback, setFeedback] = useState<"success" | "error" | null>(null);

  const handleRegister = async () => {
    try {
      // TODO: kall trpc.registrations.markPresenceByEmail her
      const success = Math.random() > 0.5; // mock for demo

      if (success) {
        setFeedback("success");
        setSearch("");
      } else {
        setFeedback("error");
        setSearch("");
      }

      // fjern blink etter 700ms
      setTimeout(() => setFeedback(null), 700);
    } catch {
      setFeedback("error");
      setTimeout(() => setFeedback(null), 700);
    }
  };

  // Hindre scroll
  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "auto";
    };
  }, []);

  return (
    <div
      className={`fixed inset-0 z-[9999] flex flex-col h-screen w-screen text-white transition-colors duration-500 ${
        feedback === "success"
          ? "bg-green-600"
          : feedback === "error"
            ? "bg-red-600"
            : "bg-tpBlue"
      }`}
    >
      {/* Main content */}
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
        <div className="flex w-full max-w-xl gap-3">
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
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
      </div>

      {/* Footer */}
      <div className="flex justify-between items-center border-t border-white/20 bg-tpBlue/95 p-4">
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
        >
          Registrer prikker
        </Button>
      </div>
    </div>
  );
}
