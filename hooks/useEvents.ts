"use client";
import { trpc } from "@/server/api/trpc/client";
import type { Event } from "../app/global";

const useEvents = () => {
  const result = trpc.events.getAll.useQuery(undefined, {
    select: (data) => data as Event[],
  });
  return { events: result.data, eventsLoading: result.isLoading };
};

export default useEvents;
