"use client";

import { EventStepperForm } from "@/components/forms/EventStepperForm";
import { Button } from "@/components/ui/button";
import { FullPageLoader } from "@/components/ui/loading-spinner";
import { Skeleton } from "@/components/ui/skeleton";
import { trpc } from "@/server/api/trpc/client";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function EditEventPage({ params }: { params: { id: string } }) {
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const router = useRouter();
  const eventId = params.id;

  // Check if user is admin
  const { data: isAdmin, isLoading: isAdminLoading } =
    trpc.admin.isAdmin.useQuery();

  // Fetch the event data
  const { data: event, isLoading: eventLoading } = trpc.events.getOne.useQuery(
    Number(eventId)
  );

  // Fetch pools for the event
  const { data: pools, isLoading: poolsLoading } =
    trpc.pools.getByEvent.useQuery(Number(eventId));

  // Fetch registrations for the event
  const { data: registrations, isLoading: registrationsLoading } =
    trpc.registrations.getByEvent.useQuery(Number(eventId));

  // Fetch companies for the dropdown
  const { data: companies, isLoading: companiesLoading } =
    trpc.companies.getAll.useQuery();

  // Fetch students for the responsible dropdown
  const { data: students, isLoading: studentsLoading } =
    trpc.students.getAll.useQuery();

  // Fetch groups for pool permissions
  const { data: groups, isLoading: groupsLoading } =
    trpc.groups.getAll.useQuery();

  // Fetch study programs for pool creation
  const { data: studyPrograms, isLoading: programsLoading } =
    trpc.groups.getStudyPrograms.useQuery();

  // Fetch specializations for all study programs
  const { data: allSpecializations, isLoading: specializationsLoading } =
    trpc.groups.getAllSpecializations.useQuery();

  const isLoading =
    companiesLoading ||
    studentsLoading ||
    isAdminLoading ||
    groupsLoading ||
    programsLoading ||
    specializationsLoading ||
    eventLoading ||
    poolsLoading ||
    registrationsLoading;

  // Transform data for the form
  const transformedPrograms = studyPrograms?.map((program) => ({
    ...program,
    specializations:
      allSpecializations
        ?.filter((spec) => spec.parent_group === program.id)
        .map((spec) => ({
          id: spec.id,
          name: spec.name,
        })) || [],
  }));

  // Set a timeout to hide the full-page loader after data is loaded or after 3 seconds
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsInitialLoading(false);
    }, 3000);

    if (!isLoading) {
      clearTimeout(timer);
      setIsInitialLoading(false);
    }

    return () => clearTimeout(timer);
  }, [isLoading]);

  // Redirect non-admin users
  useEffect(() => {
    if (!isAdminLoading && isAdmin === false) {
      router.push("/unauthorized");
    }
  }, [isAdmin, isAdminLoading, router]);

  // Show full-page loader during initial loading
  if (isInitialLoading) {
    return <FullPageLoader />;
  }

  // If not admin and loading is complete, show nothing (will be redirected)
  if (!isAdmin && !isAdminLoading) {
    return null;
  }

  // Show skeleton loading state if data is still loading
  if (isLoading) {
    return (
      <div className="container mx-auto py-8 px-4">
        <div className="mb-6">
          <Link href="/arrangementer">
            <Button
              variant="ghost"
              className="flex items-center gap-2 pl-0 hover:pl-2 transition-all"
            >
              <ArrowLeft size={18} />
              Tilbake til arrangementer
            </Button>
          </Link>
        </div>

        <div className="max-w-4xl mx-auto">
          <Skeleton className="h-10 w-1/3 mb-8" />
          <div className="space-y-6">
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-64 w-full" />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
            </div>
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-1/4" />
          </div>
        </div>
      </div>
    );
  }

  // If event not found
  if (!event) {
    return (
      <div className="container mx-auto py-8 px-4">
        <div className="mb-6">
          <Link href="/arrangementer">
            <Button
              variant="ghost"
              className="flex items-center gap-2 pl-0 hover:pl-2 transition-all"
            >
              <ArrowLeft size={18} />
              Tilbake til arrangementer
            </Button>
          </Link>
        </div>
        <div className="max-w-4xl mx-auto">
          <h1 className="text-3xl font-bold mb-8 text-red-600">
            Arrangement ikke funnet
          </h1>
        </div>
      </div>
    );
  }

  // Convert string dates to Date objects for the form
  const formDefaultValues = {
    ...event,
    start_time: event.start_time ? new Date(event.start_time) : undefined,
    end_time: event.end_time ? new Date(event.end_time) : undefined,
    company_full_name: event.Company?.company_name,
    responsible_full_name:
      event.Student?.firstname + " " + event.Student?.surname,
    pools:
      pools?.map((pool) => ({
        name: pool.name,
        capacity: pool.capacity,
        activation_date: pool.activation_date
          ? new Date(pool.activation_date)
          : undefined,
        permission_group: pool.permission_group,
      })) || [],
  };

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="mb-6">
        <Link href="/arrangementer">
          <Button
            variant="ghost"
            className="flex items-center gap-2 pl-0 hover:pl-2 transition-all"
          >
            <ArrowLeft size={18} />
            Tilbake til arrangementer
          </Button>
        </Link>
      </div>

      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-8 text-tpBlue">
          Rediger arrangement
        </h1>

        <EventStepperForm
          companies={companies || []}
          responsibles={students || []}
          groups={groups || []}
          studyPrograms={transformedPrograms || []}
          defaultValues={formDefaultValues}
          isEditing={true}
        />
      </div>
    </div>
  );
}
