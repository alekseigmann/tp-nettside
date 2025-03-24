"use server";

import { trpc } from "@/server/api/trpc/server";
import { Skeleton } from "@/components/ui/skeleton";
import EventStatsHeader from "@/components/user/EventStatsHeader";
import EventListingsTable from "@/components/user/EventListingsTable";
import { isAdmin } from "@/utils/supabase/auth";

export default async function Arrangementer() {
  try {
    // Fetch events, companies, and event pools using server-side tRPC
    const [events, companies, eventPools] = await Promise.all([
      trpc.events.getAll(),
      trpc.companies.getAll(),
      trpc.events.getEventsWithPools(),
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

    // Calculate stats for the header
    const totalEvents = events?.length || 0;

    // Calculate the number of unique companies with events
    const uniqueCompanyIds = new Set(
      events?.map((event) => event.company).filter(Boolean) || []
    );
    const uniqueCompanies = uniqueCompanyIds.size;

    return (
      <div className="flex flex-col min-h-screen max-w-screen">
        <EventStatsHeader
          totalEvents={totalEvents}
          uniqueCompanies={uniqueCompanies}
        />
        {/* Pass server-fetched data to client component */}
        <EventListingsTable
          events={events || []}
          companies={companies || []}
          eventPools={eventPools || []}
          isAdmin={adminStatus}
        />
      </div>
    );
  } catch (error) {
    console.error("Error loading events:", error);
    return (
      <div className="flex flex-col min-h-screen max-w-screen bg-white">
        {/* Error state UI */}
        <div className="container mx-auto px-4 py-16 text-center">
          <h2 className="text-2xl font-bold mb-4">Noe gikk galt</h2>
          <p className="mb-8">
            Det oppstod en feil ved lasting av arrangementer. Vennligst prøv
            igjen senere.
          </p>
        </div>
      </div>
    );
  }
}
