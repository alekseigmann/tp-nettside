import { createClient } from "@/utils/supabase/server";
import { useRouter } from "next/navigation"; // Import Next.js router for navigation
import { Event } from "@/app/global";
import EventCard from "@/app/components/admin/EventCard";

export default async function Arrangementer() {
  const supabase = createClient();

  const { data: events, error: eventError } = await supabase
      .from("Event")
      .select("*");

  if (eventError) {
    console.error(eventError);
  }

  if (events === null || events.length === 0) {
    return <p>INGEN ARRANGEMENTER UTE</p>;
  }

  return (
    <div className="flex flex-col items-center m-8 min-h-screen">
      <div className="w-full flex justify-center mb-8">
        <button className="rounded-full bg-tpPink text-white px-6 py-3 hover:bg-red-500">
          <a href="/admin_dashboard/newevent">Opprett arrangement</a>
        </button>
      </div>

      <div className="w-2/3 flex flex-col ">
        {events.map((event) => (
          <EventCard event={event}></EventCard>
        ))}
      </div>
    </div>
  );
}
