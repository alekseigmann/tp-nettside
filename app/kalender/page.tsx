export const dynamic = "force-dynamic";

import { trpc } from "@/server/api/trpc/server";
import CalendarClient from "./calendar-client";
import { isAdmin } from "@/utils/supabase/auth";

export default async function KalenderPage() {
  try {
    // Fetch events using server-side tRPC
    const [events, companies] = await Promise.all([
      trpc.events.getAll(),
      trpc.companies.getAll(),
    ]);

    // Check if the current user is an admin - this will return false for unauthenticated users
    let adminStatus = false;
    try {
      adminStatus = await isAdmin();
    } catch (error) {
      // If there's an error checking admin status, default to false
      console.error("Error checking admin status:", error);
      adminStatus = false;
    }

    return (
      <div className="container mx-auto px-2 sm:px-4 py-4 h-full">
        <h1 className="text-2xl md:text-3xl font-bold mb-3">
          Arrangementskalender
        </h1>

        <div className="w-full overflow-x-auto overflow-y-hidden pb-4">
          <div className="min-w-[800px] md:min-w-0">
            <CalendarClient
              events={events || []}
              companies={companies || []}
              isAdmin={adminStatus}
            />
          </div>
        </div>
      </div>
    );
  } catch (error) {
    console.error("Error loading events:", error);
    return (
      <div className="flex flex-col min-h-[50vh] w-full bg-white">
        <div className="container mx-auto px-4 py-8 text-center">
          <h2 className="text-xl md:text-2xl font-bold mb-3">Noe gikk galt</h2>
          <p className="mb-4">
            Det oppstod en feil ved lasting av arrangementer. Vennligst prøv
            igjen senere.
          </p>
        </div>
      </div>
    );
  }
}
