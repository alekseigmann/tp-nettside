"use client";

import { trpc } from "@/server/api/trpc/client";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { toast } from "sonner";

import { Card } from "@/components/ui/card";
import {
  Stepper,
  StepperContent,
  StepperNavigation,
} from "@/components/ui/stepper";
import {
  EventFormSchema,
  type EventFormValues,
  EventUpdateSchema,
  EventUpdateValues,
} from "@/schemas";
import { EventCompanyStep } from "./event-steps/EventCompanyStep";
import { EventDetailsStep } from "./event-steps/EventDetailsStep";
import { EventPoolsStep } from "./event-steps/EventPoolsStep";
import { EventSummaryStep } from "./event-steps/EventSummaryStep";
import { EventTimeLocationStep } from "./event-steps/EventTimeLocationStep";

interface EventStepperFormProps {
  companies: { id: number; company_name: string }[];
  responsibles: { id: string; firstname: string; surname: string }[];
  groups: { id: number; name: string }[];
  studyPrograms: {
    id: number;
    name: string;
    specializations: { id: number; name: string }[];
  }[];
  defaultValues?: any; // Loosen type to accept raw DB data
  isEditing?: boolean;
}

export function EventStepperForm({
  companies,
  responsibles,
  groups,
  studyPrograms,
  defaultValues,
  isEditing = false,
}: EventStepperFormProps) {
  const router = useRouter();
  const [activeStep, setActiveStep] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [createdEventId, setCreatedEventId] = useState<number | null>(
    defaultValues?.id || null
  );

  // Define the steps
  const steps = [
    { id: "details", label: "Detaljer", descriptix: "Tittel og beskrivelse" },
    { id: "time-location", label: "Tid og sted", description: "Når og hvor" },
    {
      id: "company",
      label: "Bedrift",
      description: "Velg bedrift og ansvarlig",
    },
    {
      id: "pools",
      label: "Påmelding",
      description: "Opprett påmeldingsgrupper",
    },
    {
      id: "summary",
      label: "Oppsummering",
      description: isEditing ? "Bekreft endringer" : "Bekreft og opprett",
    },
  ];

  const transformedDefaultValues = useMemo(() => {
    if (!defaultValues) {
      return {
        title: "",
        description: "",
        active: false,
        registration_type: "pools",
        total_capacity: null,
        pools: [],
      };
    }

    const { pools, total_capacity, ...eventData } = defaultValues;
    const isPoolBased = total_capacity === null || total_capacity === undefined;

    return {
      ...eventData,
      start_time: eventData.start_time ? new Date(eventData.start_time) : null,
      end_time: eventData.end_time ? new Date(eventData.end_time) : null,
      registration_type: isPoolBased ? "pools" : "open",
      total_capacity: total_capacity,
      company_full_name:
        eventData.Company?.company_name || "Ukjent bedriftnavn",
      responsible_full_name:
        `${eventData.Student?.firstname} ${eventData.Student?.surname}`.trim() ||
        "Ukjent ansvarlig",
      pools: (pools || []).map((pool: any) => {
        // Find the study program this pool belongs to.
        // We can infer this from the first permission's group ID.
        let studyProgramId = null;
        if (pool.PoolPermission && pool.PoolPermission.length > 0) {
          const firstPermission = pool.PoolPermission[0];
          const program = studyPrograms.find(
            (p) =>
              p.id === firstPermission.group_id ||
              p.specializations.some((s) => s.id === firstPermission.group_id)
          );
          if (program) {
            studyProgramId = program.id;
          }
        }

        return {
          id: pool.id,
          name: pool.name || "",
          capacity: pool.capacity,
          activation_date: pool.activation_date
            ? new Date(pool.activation_date)
            : null,
          // The raw data from Supabase nests permissions under the table name
          permissions: (pool.PoolPermission || []).map((p: any) => ({
            group_id: p.group_id,
            year_restriction: p.year_restriction,
          })),
          // Add the temporary UI field
          studyProgramId: studyProgramId,
        };
      }),
    };
  }, [defaultValues, studyPrograms]);

  // Initialize the form with default values
  const methods = useForm<EventFormValues>({
    resolver: zodResolver(EventFormSchema),
    defaultValues: transformedDefaultValues,
    mode: "onChange",
  });

  // Get the createEvent and updateEvent mutations
  const createEvent = trpc.events.createEvent.useMutation({
    onSuccess: (data) => {
      if (data?.id) {
        setCreatedEventId(data.id);
        const { pools, registration_type } = methods.getValues();

        if (registration_type === "pools" && pools.length > 0) {
          updatePoolsForEvent.mutate({
            eventId: data.id,
            pools: pools,
          });
        } else {
          // For "open" events or events with no pools
          setIsSubmitting(false);
          toast.success("Arrangement opprettet!");
          router.push("/arrangementer");
          router.refresh();
        }
      } else {
        toast.error("Noe gikk galt ved opprettelse av arrangement");
        setIsSubmitting(false);
      }
    },
    onError: (error) => {
      toast.error(`Feil ved opprettelse av arrangement: ${error.message}`);
      setIsSubmitting(false);
    },
  });

  const updatePoolsForEvent = trpc.pools.updateForEvent.useMutation({
    onSuccess: () => {
      toast.success("Arrangement og påmeldingsgrupper er oppdatert!");
      if (isEditing) {
        router.push(`/arrangementer/${defaultValues?.id}`);
      } else {
        router.push(`/arrangementer`);
      }
      router.refresh();
    },
    onError: (error) => {
      toast.error(
        `En feil oppstod ved oppdatering av påmeldingsgrupper: ${error.message}`
      );
      setIsSubmitting(false);
    },
  });

  const updateEvent = trpc.events.updateEvent.useMutation({
    onSuccess: async (data) => {
      if (!data?.id) {
        toast.error("Noe gikk galt ved oppdatering av arrangement");
        setIsSubmitting(false);
        return;
      }

      const { pools, registration_type } = methods.getValues();

      if (registration_type === "pools") {
        updatePoolsForEvent.mutate({
          eventId: data.id,
          pools: pools,
        });
      } else {
        // For "open" events, we might need to delete existing pools
        updatePoolsForEvent.mutate({
          eventId: data.id,
          pools: [], // This will clear any existing pools
        });
      }
    },
    onError: (error) => {
      toast.error(`Feil ved oppdatering av arrangement: ${error.message}`);
      setIsSubmitting(false);
    },
  });

  // Handle form submission
  const handleCreateEvent = async (data: EventFormValues) => {
    setIsSubmitting(true);
    const { pools, registration_type, ...eventData } = data;

    const formattedData: Omit<
      EventFormValues,
      "pools" | "start_time" | "end_time"
    > & {
      start_time: string;
      end_time: string;
      total_capacity?: number | null;
    } = {
      ...eventData,
      start_time: eventData.start_time.toISOString(),
      end_time: eventData.end_time.toISOString(),
      registration_type: registration_type,
    };

    if (registration_type === "open") {
      formattedData.total_capacity = data.total_capacity;
    } else {
      formattedData.total_capacity = null;
    }

    if (isEditing && defaultValues?.id) {
      // For updates, we just trigger the updateEvent mutation.
      updateEvent.mutate({
        id: defaultValues.id,
        data: formattedData,
      });
    } else {
      // For creations, trigger the createEvent mutation.
      createEvent.mutate(formattedData);
    }
  };

  // Handle next step
  const handleNext = async () => {
    const validStep = await isStepValid();
    if (!validStep) return;

    if (activeStep === steps.length - 1) {
      // Final step - create event and redirect
      try {
        const isValid = await methods.trigger();
        if (isValid) {
          const data = methods.getValues();
          handleCreateEvent(data);
        }
      } catch (error) {
        console.error("Form validation error:", error);
      }
    } else {
      // Just move to the next step
      setActiveStep((prev) => prev + 1);
    }
  };

  // Handle previous step
  const handlePrevious = () => {
    setActiveStep((prev) => Math.max(0, prev - 1));
  };

  // Handle step click
  const handleStepClick = (stepIndex: number) => {
    if (stepIndex < activeStep) {
      setActiveStep(stepIndex);
    }
  };

  // Check if current step is valid
  const isStepValid = async () => {
    const fields = getStepFields(activeStep);
    if (!fields) return true;

    const result = await methods.trigger(fields);
    return result;
  };

  // Get fields to validate for each step
  const getStepFields = (
    step: number
  ): Array<keyof EventFormValues> | undefined => {
    switch (step) {
      case 0: // Details
        return ["title", "description"];
      case 1: // Time and location
        return ["start_time", "end_time", "location"];
      case 2: // Company
        return ["company", "responsible"];
      case 3: // Pools
        return ["pools", "registration_type", "total_capacity"];
      case 4: // Summary
        return [];
      default:
        return undefined;
    }
  };

  return (
    <FormProvider {...methods}>
      <div className="space-y-8">
        <Stepper
          steps={steps}
          activeStep={activeStep}
          onStepClick={handleStepClick}
          className="mb-8"
        />

        <Card className="p-6">
          <StepperContent step={0} activeStep={activeStep}>
            <EventDetailsStep />
          </StepperContent>

          <StepperContent step={1} activeStep={activeStep}>
            <EventTimeLocationStep />
          </StepperContent>

          <StepperContent step={2} activeStep={activeStep}>
            <EventCompanyStep
              companies={companies}
              responsibles={responsibles}
            />
          </StepperContent>

          <StepperContent step={3} activeStep={activeStep}>
            <EventPoolsStep studyPrograms={studyPrograms} />
          </StepperContent>

          <StepperContent step={4} activeStep={activeStep}>
            <EventSummaryStep
              eventData={methods.getValues()}
              createdPools={methods.getValues("pools")}
            />
          </StepperContent>

          <StepperNavigation
            activeStep={activeStep}
            steps={steps}
            onNext={handleNext}
            onPrevious={handlePrevious}
            isNextDisabled={
              (activeStep < 3 && methods.formState.isSubmitting) || isSubmitting
            }
            isPreviousDisabled={false}
            isLoading={
              isSubmitting || (activeStep < 3 && methods.formState.isSubmitting)
            }
          />
        </Card>
      </div>
    </FormProvider>
  );
}
