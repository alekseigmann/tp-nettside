"use client";

import { useState, useMemo } from "react";
import useEvents from "@/hooks/useEvents";
import useCompanies from "@/hooks/useCompanies";
import useGroups from "@/hooks/useGroups";
import { Skeleton } from "@/components/ui/skeleton";
import EventStatsHeader from "@/components/user/EventStatsHeader";
import EventListingsTable from "@/components/user/EventListingsTable";

export default function Arrangementer() {
  const { events, eventsLoading, eventPools, poolsLoading } = useEvents();
  const { companies, companiesLoading } = useCompanies();

  // Fetch study programs using the useGroups hook
  const { getStudyPrograms } = useGroups();
  const { data: studyPrograms, isLoading: programsLoading } =
    getStudyPrograms();

  const isLoading =
    eventsLoading || poolsLoading || companiesLoading || programsLoading;

  if (isLoading) {
    return (
      <div className="flex flex-col min-h-screen max-w-screen bg-white">
        {/* Skeleton for EventStatsHeader */}
        <div className="w-full pt-28 pb-16 lg:pt-36 lg:pb-24 bg-white">
          <div className="container mx-auto">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
              <div className="flex gap-4 flex-col items-start">
                <Skeleton className="h-6 w-24" />
                <div className="flex gap-2 flex-col">
                  <Skeleton className="h-12 w-full max-w-xl" />
                  <Skeleton className="h-24 w-full max-w-sm" />
                </div>
              </div>
              <div className="flex justify-center items-center">
                <div className="grid grid-cols-2 gap-8 w-full">
                  <div className="flex flex-col items-center">
                    <Skeleton className="w-8 h-8 mb-4 rounded-full" />
                    <div className="flex flex-col items-center">
                      <Skeleton className="h-12 w-24 mb-2" />
                      <Skeleton className="h-6 w-32" />
                    </div>
                  </div>
                  <div className="flex flex-col items-center">
                    <Skeleton className="w-8 h-8 mb-4 rounded-full" />
                    <div className="flex flex-col items-center">
                      <Skeleton className="h-12 w-24 mb-2" />
                      <Skeleton className="h-6 w-32" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Skeleton for event listings */}
        <div className="container mx-auto px-4 py-8">
          <div className="grid grid-cols-1 gap-6">
            {/* Skeleton for toolbar */}
            <Skeleton className="h-16 w-full rounded-lg mb-4" />

            {/* Skeleton for event listings */}
            <Skeleton className="h-[600px] w-full rounded-lg" />
          </div>
        </div>
      </div>
    );
  }

  // Calculate real stats for the header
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
      <EventListingsTable
        events={events || []}
        companies={companies || []}
        eventPools={eventPools || []}
      />
    </div>
  );
}
