"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { AttendanceOverlay } from "@/components/admin/AttendanceOverlay";

interface AttendanceBoxProps {
  eventId: number;
  eventTitle: string;
  companyName?: string;
}

export function AttendanceBox({
  eventId,
  eventTitle,
  companyName,
}: AttendanceBoxProps) {
  const [showOverlay, setShowOverlay] = useState(false);

  return (
    <>
      <div className="bg-white border rounded-lg shadow-sm">
        <div className="p-4 border-b">
          <h3 className="text-lg font-semibold">Oppmøte</h3>
        </div>
        <div className="p-4">
          <Button className="w-full" onClick={() => setShowOverlay(true)}>
            Ta oppmøte
          </Button>
        </div>
      </div>

      {showOverlay && (
        <AttendanceOverlay
          onClose={() => setShowOverlay(false)}
          eventId={Number(eventId)} // 👈 Viktig
          eventTitle={eventTitle}
          companyName={companyName}
        />
      )}
    </>
  );
}
