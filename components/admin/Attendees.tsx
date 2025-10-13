"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { AttendanceOverlay } from "@/components/admin/AttendanceOverlay";
import { AttendanceBox } from "@/components/admin/AttendanceBox";

interface AttendeesProps {
  eventId: number;
  eventTitle: string;
  companyName?: string;
  isAdmin: boolean;
  attendees: {
    påmeldte: number;
    email: string;
    status: string;
    created_at: string;
  }[];
}

const Attendees: React.FC<AttendeesProps> = ({
  attendees,
  eventId,
  eventTitle,
  companyName,
  isAdmin,
}) => {
  const [showOverlay, setShowOverlay] = useState(false);

  return (
    <div>
      {/* Buttons */}
      <div className="flex flex-row space-x-8 w-full mb-4">
        <Button
          className="hover:bg-tpPink"
          onClick={() => setShowOverlay(true)}
        >
          Ta oppmøte
        </Button>
        <Button className="hover:bg-tpPink">Se statistikk</Button>
        <Button className="hover:bg-tpPink">Default SPU</Button>
        <Button className="hover:bg-tpPink">Lag SPU</Button>
        <Button className="hover:bg-tpPink">Send epost til alle</Button>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-lg mt-12 space-x-8 w-full shadow-lg">
        <table className="min-w-full table-auto border-collapse border ">
          <thead className="bg-tpBlue text-white text-sm">
            <tr>
              <td className="p-4 text-center">Påmeldte</td>
              <td className="p-4 text-center">Meldt interesse</td>
              <td className="p-4 text-center">Venteliste</td>
              <td className="p-4 text-center">For sent avmeldt</td>
              <td className="p-4 text-center">Avmeldt</td>
            </tr>
          </thead>
          <tbody className="bg-gray-50">
            <td className="border p-4 text-center">10</td>
            <td className="border p-4 text-center">5</td>
            <td className="border p-4 text-center">0</td>
            <td className="border p-4 text-center">0</td>
            <td className="border p-4 text-center">0</td>
          </tbody>
        </table>
      </div>

      {isAdmin && (
        <AttendanceBox
          eventId={eventId}
          eventTitle={eventTitle}
          companyName={companyName}
        />
      )}

      {showOverlay && (
        <AttendanceOverlay
          onClose={() => setShowOverlay(false)}
          eventId={Number(eventId)} // 👈 Viktig
          eventTitle={eventTitle}
          companyName={companyName}
        />
      )}
    </div>
  );
};

export default Attendees;
