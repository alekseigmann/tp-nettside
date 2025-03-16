"use client";
import { trpc } from "@/server/api/trpc/client";
import type { Event } from "../app/global";

const useEvents = () => {
  // Fetch events with their pools and permission groups
  const result = trpc.events.getAll.useQuery(undefined, {
    select: (data) => data as Event[],
  });

  // Get events with pools to see which study programs they're associated with
  const poolsResult = trpc.events.getEventsWithPools.useQuery(undefined, {
    enabled: !!result.data,
  });

  return {
    events: result.data,
    eventsLoading: result.isLoading,
    eventPools: poolsResult.data,
    poolsLoading: poolsResult.isLoading,
  };
};

export default useEvents;
