"use client";

import type { Event } from "@/app/global";
import { useRouter } from "next/navigation";

type EventCardProps = {
  event: Event;
};

const EventCard = ({ event }: EventCardProps) => {
  const router = useRouter();

  return (
    <div
      key={event.id}
      className="flex justify-between items-center p-6 bg-white rounded-xl shadow-lg border border-gray-200 cursor-pointer hover:bg-gray-100 hover:shadow-md transition-all duration-200"
      onClick={() => router.push(`/admin_dashboard/events_info/${event.id}`)} // Navigate on click
      title="Klikk for mer informasjon" // Tooltip on hover
    >
      <div className="font-bold text-2xl flex-shrink-0 w-1/4">
        {event.company}
      </div>

      <div className="text-left w-2/4">
        <p className="font-bold text-lg">Dato: </p>
        <p>
          {" "}
          {event.start_time
            ? new Date(event.start_time).toLocaleDateString()
            : "Ikke satt"}
        </p>
      </div>
      <div className="text-left w-2/4">
        <p className="font-bold text-lg">Ansvarlig: </p>
        <p>{event.responsible}</p>
      </div>
    </div>
  );
};

export default EventCard;
